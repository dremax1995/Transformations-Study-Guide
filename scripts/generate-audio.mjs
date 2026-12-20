/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Bulk offline audio generator using Kokoro-82M (Apache-2.0) + ffmpeg mono MP3.
 *
 * Pre-generates:
 *   - Female voice pack: `af_heart` (US English, Grade A)
 *   - Male voice pack:   `am_puck`  (US English, younger/brighter male)
 *
 * Features:
 *   - Incremental & resumable: skips clips whose textHash already matches the manifest
 *     and whose MP3 file exists on disk with matching byte size.
 *   - Compact mono 24 kHz MP3 (`-b:a 32k`, ~6.8 MB per complete ~28-minute pack).
 *   - Writes `public/audio/manifest.json` with exact file list, byte sizes, SHA-256
 *     checksums, durations, and total pack bytes so the app verifies 100% integrity
 *     before marking any offline voice pack complete.
 *
 * Usage:
 *   node scripts/generate-audio.mjs                       # generate all missing clips (both voices)
 *   node scripts/generate-audio.mjs --voice=female        # only female pack
 *   node scripts/generate-audio.mjs --voice=male          # only male pack
 *   node scripts/generate-audio.mjs --lesson=intro-overview
 *   node scripts/generate-audio.mjs --only=settings-voice-preview
 *   node scripts/generate-audio.mjs --limit=5             # quick batch run
 *   node scripts/generate-audio.mjs --force               # regenerate even if cached
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { KokoroTTS } from 'kokoro-js';

const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const MP3_BITRATE = '32k';
const SAMPLE_RATE = 24000;

const VOICES = {
  female: {
    id: 'af_heart',
    label: 'Female (Heart, US English)',
    licence: 'Apache-2.0',
  },
  male: {
    id: 'am_puck',
    label: 'Male (Puck, US English)',
    licence: 'Apache-2.0',
  },
};

function parseArgs(argv) {
  const opts = {
    voice: 'both',
    lesson: null,
    only: null,
    limit: Infinity,
    force: false,
  };
  for (const arg of argv) {
    if (arg.startsWith('--voice=')) opts.voice = arg.slice('--voice='.length);
    else if (arg.startsWith('--lesson=')) opts.lesson = arg.slice('--lesson='.length);
    else if (arg.startsWith('--only=')) opts.only = arg.slice('--only='.length);
    else if (arg.startsWith('--limit=')) opts.limit = Number(arg.slice('--limit='.length)) || Infinity;
    else if (arg === '--force') opts.force = true;
  }
  return opts;
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return {
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    bytes: buf.length,
  };
}

function writeMonoWav(samples, sampleRate, wavPath) {
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(wavPath, buf);
}

/**
 * Splits long lesson scripts into sentence-sized chunks (<= maxChars) so
 * Kokoro-82M never hits its ~510-phoneme silent truncation limit.
 */
function splitTextIntoChunks(text, maxChars = 260) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return [cleaned];

  const sentences = cleaned
    .split(/(?<=[.!?])\s+(?=[A-Z0-9("'])/)
    .map(s => s.trim())
    .filter(Boolean);

  const chunks = [];
  let current = '';

  const pushOversized = sentence => {
    const parts = sentence.split(/(?<=[;:])\s+|(?<=,)\s+/);
    let buf = '';
    for (const part of parts) {
      if (!buf) {
        buf = part;
      } else if (buf.length + 1 + part.length <= maxChars) {
        buf += ` ${part}`;
      } else {
        chunks.push(buf.trim());
        buf = part;
      }
    }
    if (buf.trim()) chunks.push(buf.trim());
  };

  for (const sentence of sentences) {
    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      pushOversized(sentence);
    } else if (!current) {
      current = sentence;
    } else if (current.length + 1 + sentence.length <= maxChars) {
      current += ` ${sentence}`;
    } else {
      chunks.push(current.trim());
      current = sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks.length > 0 ? chunks : [cleaned];
}

async function synthesizeLongText(tts, text, voiceId, speed = 0.98) {
  const chunks = splitTextIntoChunks(text);
  if (chunks.length === 1) {
    return await tts.generate(chunks[0], { voice: voiceId, speed });
  }

  const arrays = [];
  let sampleRate = SAMPLE_RATE;
  for (const chunk of chunks) {
    const res = await tts.generate(chunk, { voice: voiceId, speed });
    sampleRate = res.sampling_rate;
    arrays.push(res.audio);
  }

  // Insert a short natural teacher pause (220 ms) between sentence chunks
  const gapSamples = Math.round(sampleRate * 0.22);
  let totalLen = gapSamples * (arrays.length - 1);
  for (const a of arrays) totalLen += a.length;

  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (let i = 0; i < arrays.length; i++) {
    merged.set(arrays[i], offset);
    offset += arrays[i].length;
    if (i < arrays.length - 1) offset += gapSamples;
  }

  return { audio: merged, sampling_rate: sampleRate };
}

function loadExistingManifest(manifestPath) {
  if (!fs.existsSync(manifestPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    return null;
  }
}

function buildManifest(scriptsData, audioRoot, existing, newlyGenerated = new Map()) {
  const voicesOut = {};

  for (const voiceKey of ['female', 'male']) {
    const files = [];
    let totalBytes = 0;
    let totalDurationSec = 0;

    for (const clip of scriptsData.clips) {
      const absPath = path.join(audioRoot, voiceKey, clip.path);
      if (!fs.existsSync(absPath)) continue;

      const fresh = newlyGenerated.get(`${voiceKey}/${clip.id}`);
      const prevEntry = existing?.voices?.[voiceKey]?.files?.find(f => f.id === clip.id);
      const stat = fs.statSync(absPath);
      if (stat.size <= 0) continue;

      let sha256;
      let durationSec;
      if (fresh && fresh.bytes === stat.size) {
        sha256 = fresh.sha256;
        durationSec = fresh.durationSec;
      } else if (prevEntry && prevEntry.bytes === stat.size && prevEntry.textHash === clip.textHash && prevEntry.sha256) {
        sha256 = prevEntry.sha256;
        durationSec = prevEntry.durationSec ?? 0;
      } else {
        sha256 = sha256File(absPath).sha256;
        durationSec = prevEntry?.durationSec ?? 0;
      }

      files.push({
        id: clip.id,
        lessonId: clip.lessonId,
        path: clip.path,
        bytes: stat.size,
        sha256,
        textHash: clip.textHash,
        durationSec: +Number(durationSec || 0).toFixed(2),
      });
      totalBytes += stat.size;
      totalDurationSec += Number(durationSec || 0);
    }

    voicesOut[voiceKey] = {
      voiceId: VOICES[voiceKey].id,
      label: VOICES[voiceKey].label,
      licence: VOICES[voiceKey].licence,
      complete: files.length === scriptsData.clips.length,
      clipCount: files.length,
      expectedClipCount: scriptsData.clips.length,
      totalBytes,
      totalDurationSec: +totalDurationSec.toFixed(1),
      files,
    };
  }

  const clipIndex = {};
  for (const clip of scriptsData.clips) {
    clipIndex[clip.id] = {
      lessonId: clip.lessonId,
      kind: clip.kind,
      path: clip.path,
      textHash: clip.textHash,
    };
  }

  return {
    version: scriptsData.version || '1.0.0',
    generatedAt: new Date().toISOString(),
    engine: MODEL_ID,
    engineLicence: 'Apache-2.0',
    format: `audio/mpeg (mono ${SAMPLE_RATE} Hz, ${MP3_BITRATE} MP3)`,
    expectedClipCount: scriptsData.clips.length,
    clips: clipIndex,
    voices: voicesOut,
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const scriptsPath = path.resolve(process.cwd(), 'scripts/audio-scripts.json');
  if (!fs.existsSync(scriptsPath)) {
    console.error('Missing scripts/audio-scripts.json. Run: npx tsx scripts/extract-scripts.ts');
    process.exit(1);
  }

  const scriptsData = JSON.parse(fs.readFileSync(scriptsPath, 'utf8'));
  const audioRoot = path.resolve(process.cwd(), 'public/audio');
  const manifestPath = path.join(audioRoot, 'manifest.json');
  fs.mkdirSync(audioRoot, { recursive: true });

  const existing = loadExistingManifest(manifestPath);
  const targetVoices =
    opts.voice === 'both' ? ['female', 'male'] : [opts.voice];

  for (const v of targetVoices) {
    if (!VOICES[v]) {
      console.error(`Unknown voice "${v}". Use female, male, or both.`);
      process.exit(1);
    }
  }

  const targetClips = scriptsData.clips.filter(clip => {
    if (opts.only && clip.id !== opts.only) return false;
    if (opts.lesson && clip.lessonId !== opts.lesson) return false;
    return true;
  });

  if (targetClips.length === 0) {
    console.log('No matching clips found.');
    return;
  }

  console.log(`Loading ${MODEL_ID} (dtype: q8, device: cpu)...`);
  const tLoad = performance.now();
  const tts = await KokoroTTS.from_pretrained(MODEL_ID, {
    dtype: 'q8',
    device: 'cpu',
  });
  console.log(`Model ready in ${Math.round(performance.now() - tLoad)} ms`);

  const tmpWav = path.join(os.tmpdir(), `csec-kokoro-${process.pid}.wav`);
  const newlyGenerated = new Map();
  let generatedCount = 0;
  let skippedCount = 0;

  try {
    for (const voiceKey of targetVoices) {
      const voiceId = VOICES[voiceKey].id;
      for (const clip of targetClips) {
        if (generatedCount >= opts.limit) break;

        const outPath = path.join(audioRoot, voiceKey, clip.path);
        const prevEntry = existing?.voices?.[voiceKey]?.files?.find(f => f.id === clip.id);

        if (
          !opts.force &&
          fs.existsSync(outPath) &&
          prevEntry &&
          prevEntry.textHash === clip.textHash &&
          fs.statSync(outPath).size === prevEntry.bytes &&
          prevEntry.bytes > 0
        ) {
          skippedCount++;
          continue;
        }

        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        const t0 = performance.now();
        const result = await synthesizeLongText(tts, clip.spokenText, voiceId, 0.98);
        const durSec = result.audio.length / result.sampling_rate;
        writeMonoWav(result.audio, result.sampling_rate, tmpWav);

        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-loglevel', 'error',
            '-i', tmpWav,
            '-ac', '1',
            '-ar', String(SAMPLE_RATE),
            '-b:a', MP3_BITRATE,
            outPath,
          ],
          { stdio: 'pipe' }
        );

        const { bytes, sha256 } = sha256File(outPath);
        const ms = Math.round(performance.now() - t0);
        generatedCount++;
        newlyGenerated.set(`${voiceKey}/${clip.id}`, {
          bytes,
          sha256,
          durationSec: +durSec.toFixed(2),
        });
        console.log(
          `[${voiceKey}/${clip.id}] ${durSec.toFixed(1)}s audio, ${(bytes / 1024).toFixed(1)} KB MP3 (${ms} ms)`
        );

        // Flush manifest incrementally so interrupted runs never lose completed clips
        const partialManifest = buildManifest(scriptsData, audioRoot, existing, newlyGenerated);
        fs.writeFileSync(manifestPath, JSON.stringify(partialManifest, null, 2));
      }
    }
  } finally {
    if (fs.existsSync(tmpWav)) fs.unlinkSync(tmpWav);
    const updatedManifest = buildManifest(scriptsData, audioRoot, existing, newlyGenerated);
    fs.writeFileSync(manifestPath, JSON.stringify(updatedManifest, null, 2));
    console.log(
      `Done. Generated: ${generatedCount}, skipped (unchanged): ${skippedCount}. Manifest updated at public/audio/manifest.json`
    );
    for (const v of ['female', 'male']) {
      const info = updatedManifest.voices[v];
      console.log(
        `  ${v} (${info.voiceId}): ${info.clipCount}/${info.expectedClipCount} clips, ${(info.totalBytes / 1048576).toFixed(2)} MB, complete=${info.complete}`
      );
    }
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
