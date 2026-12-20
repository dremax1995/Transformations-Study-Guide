/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Student Audio & Offline Voice Pack Service.
 *
 * Architecture:
 *  - ZERO neural TTS engine / ONNX runtime inside the browser bundle.
 *  - Fixed pre-generated Kokoro-82M MP3 voices (`public/audio/<voice>/...`):
 *      * Female: `af_heart` (US English, Apache-2.0)
 *      * Male:   `am_puck`  (US English, Apache-2.0)
 *  - System Default: Browser `window.speechSynthesis` with shared Stage 1
 *    math-to-speech normalization (`mathNormalizer.ts`).
 *
 * Strict Online & Offline Rules:
 *  - Online without downloaded pack: streams MP3s directly from network using
 *    `cache: 'no-store'` — NEVER writes streamed clips to any offline cache.
 *  - Offline playback of Female/Male: allowed ONLY when that voice's COMPLETE
 *    pack is verified inside its dedicated Cache API bucket with a matching
 *    `/.pack-verified.json` marker. Never silently switches voices!
 *  - Separate buckets:
 *      * `csec-audio-female-v1` (staging: `csec-audio-tmp-female-v1`)
 *      * `csec-audio-male-v1`   (staging: `csec-audio-tmp-male-v1`)
 *    Removing one voice pack NEVER affects the other or essential app files.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyPronunciationDictionary,
  CUSTOM_PRONUNCIATION_RULES,
  fallbackLatexToSpeech,
  MathSpeechStyle,
  normalizeMathToSpeech,
  normalizeMathToSpeechSync,
  OPTIMAL_MATH_STYLE,
  prepareTextForTts,
  PronunciationRule,
  registerSreCustomLoader,
} from './mathNormalizer';

export {
  applyPronunciationDictionary,
  CUSTOM_PRONUNCIATION_RULES,
  fallbackLatexToSpeech,
  normalizeMathToSpeech,
  normalizeMathToSpeechSync,
  OPTIMAL_MATH_STYLE,
  prepareTextForTts,
  registerSreCustomLoader,
};
export type { MathSpeechStyle, PronunciationRule };

export type VoiceChoice = 'female' | 'male' | 'system';
export type PreGeneratedVoice = 'female' | 'male';
export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused';
export type PackStatus = 'not-downloaded' | 'downloading' | 'verified' | 'error';

export const SPEECH_SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
export type SpeechSpeed = (typeof SPEECH_SPEED_OPTIONS)[number];

export interface MathSpeechPreferences {
  voice: VoiceChoice;
  speed: SpeechSpeed;
}

export function normalizeSpeechSpeed(raw: unknown): SpeechSpeed {
  const num = typeof raw === 'number' ? raw : Number(raw);
  return (SPEECH_SPEED_OPTIONS as readonly number[]).includes(num)
    ? (num as SpeechSpeed)
    : 1;
}

export interface AudioManifestFile {
  id: string;
  lessonId: string;
  path: string;
  bytes: number;
  sha256: string;
  textHash: string;
  durationSec: number;
}

export interface AudioManifestVoice {
  voiceId: string;
  label: string;
  licence: string;
  complete: boolean;
  clipCount: number;
  expectedClipCount: number;
  totalBytes: number;
  totalDurationSec: number;
  files: AudioManifestFile[];
}

export interface AudioManifest {
  version: string;
  generatedAt: string;
  engine: string;
  engineLicence: string;
  format: string;
  expectedClipCount: number;
  clips: Record<
    string,
    {
      lessonId: string;
      kind: string;
      path: string;
      textHash: string;
    }
  >;
  voices: Record<PreGeneratedVoice, AudioManifestVoice>;
}

export interface VoicePackState {
  status: PackStatus;
  progress: number; // 0..100
  downloadedBytes: number;
  totalBytes: number;
  clipCount: number;
  expectedClipCount: number;
  completeOnServer: boolean;
  verifiedAt: string | null;
  error: string | null;
}

export interface MathSpeechSnapshot {
  activeClipId: string | null;
  status: PlaybackStatus;
  progress: number; // 0..1
  currentTime: number;
  duration: number;
  error: string | null;
  notice: string | null;
  manifestLoaded: boolean;
  manifest: AudioManifest | null;
  packStates: Record<PreGeneratedVoice, VoicePackState>;
  prefs: MathSpeechPreferences;
}

const VOICE_PREFS_KEY = 'csec_voice_prefs_v1';
const OPTIMAL_SYSTEM_RATE = 0.95;

export const PACK_VERIFIED_MARKER = '/.pack-verified.json';

export function getPackCacheName(voice: PreGeneratedVoice): string {
  return `csec-audio-${voice}-v1`;
}

export function getPackTmpCacheName(voice: PreGeneratedVoice): string {
  return `csec-audio-tmp-${voice}-v1`;
}

export function getAudioBasePath(): string {
  if (typeof window === 'undefined') return './audio';
  try {
    const base = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? './';
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    return `${cleanBase}audio`;
  } catch {
    return './audio';
  }
}

export function getClipUrl(voice: PreGeneratedVoice, relativePath: string): string {
  return `${getAudioBasePath()}/${voice}/${relativePath}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 MB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const DEFAULT_PREFS: MathSpeechPreferences = {
  voice: 'system',
  speed: 1,
};

function makeInitialPackState(): VoicePackState {
  return {
    status: 'not-downloaded',
    progress: 0,
    downloadedBytes: 0,
    totalBytes: 0,
    clipCount: 0,
    expectedClipCount: 0,
    completeOnServer: false,
    verifiedAt: null,
    error: null,
  };
}

// =============================================================================
// 1. Preferences (localStorage — VoiceChoice & playback speed multiplier)
// =============================================================================

export function getMathSpeechPreferences(): MathSpeechPreferences {
  try {
    const raw = typeof window !== 'undefined' ? localStorage.getItem(VOICE_PREFS_KEY) : null;
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<MathSpeechPreferences> & {
      gender?: 'auto' | 'female' | 'male';
    };

    let voice: VoiceChoice = DEFAULT_PREFS.voice;
    if (parsed.voice === 'male' || parsed.voice === 'female' || parsed.voice === 'system') {
      voice = parsed.voice;
    } else if (parsed.gender === 'male' || parsed.gender === 'female') {
      voice = parsed.gender;
    } else if (parsed.gender === 'auto') {
      voice = 'system';
    }
    const speed = normalizeSpeechSpeed(parsed.speed);
    return { voice, speed };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveMathSpeechPreferences(prefs: MathSpeechPreferences): void {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        VOICE_PREFS_KEY,
        JSON.stringify({
          voice: prefs.voice,
          speed: normalizeSpeechSpeed(prefs.speed),
        })
      );
    }
  } catch {
    // Ignore storage restrictions
  }
}

// =============================================================================
// 2. Manifest Loading & Complete Pack Integrity Verification
// =============================================================================

interface PackMarker {
  voice: PreGeneratedVoice;
  version: string;
  voiceId: string;
  clipCount: number;
  totalBytes: number;
  verifiedAt: string;
}

let audioManifest: AudioManifest | null = null;
let manifestLoadPromise: Promise<AudioManifest | null> | null = null;
let manifestLoaded = false;

const packStates: Record<PreGeneratedVoice, VoicePackState> = {
  female: makeInitialPackState(),
  male: makeInitialPackState(),
};

function syncPackMetadataFromManifest(manifest: AudioManifest | null): void {
  if (!manifest) return;
  for (const voice of ['female', 'male'] as PreGeneratedVoice[]) {
    const info = manifest.voices?.[voice];
    if (!info) continue;
    packStates[voice] = {
      ...packStates[voice],
      totalBytes: info.totalBytes,
      clipCount: info.clipCount,
      expectedClipCount: info.expectedClipCount,
      completeOnServer: Boolean(info.complete && info.files.length === info.expectedClipCount && info.expectedClipCount > 0),
    };
  }
}

export async function loadAudioManifest(force = false): Promise<AudioManifest | null> {
  if (audioManifest && !force) return audioManifest;
  if (manifestLoadPromise && !force) return manifestLoadPromise;

  manifestLoadPromise = (async () => {
    if (typeof fetch === 'undefined') {
      manifestLoaded = true;
      return null;
    }
    try {
      const res = await fetch(`${getAudioBasePath()}/manifest.json`, { cache: 'no-cache' });
      if (!res.ok) {
        manifestLoaded = true;
        notifySubscribers();
        return null;
      }
      const data = (await res.json()) as AudioManifest;
      audioManifest = data;
      manifestLoaded = true;
      syncPackMetadataFromManifest(data);
      await verifyAllInstalledPacks();
      notifySubscribers();
      return data;
    } catch {
      manifestLoaded = true;
      notifySubscribers();
      return null;
    } finally {
      manifestLoadPromise = null;
    }
  })();

  return manifestLoadPromise;
}

/**
 * Verifies that a voice's dedicated Cache API bucket holds a valid atomic
 * `/.pack-verified.json` marker AND matches every required file in the manifest.
 */
export async function verifyPackCache(
  voice: PreGeneratedVoice,
  manifest: AudioManifest | null
): Promise<{ verified: boolean; verifiedAt: string | null }> {
  if (typeof caches === 'undefined') return { verified: false, verifiedAt: null };
  try {
    const cacheName = getPackCacheName(voice);
    const cacheKeys = await caches.keys();
    if (!cacheKeys.includes(cacheName)) {
      return { verified: false, verifiedAt: null };
    }

    const cache = await caches.open(cacheName);
    const markerRes = await cache.match(PACK_VERIFIED_MARKER);
    if (!markerRes) {
      return { verified: false, verifiedAt: null };
    }

    const marker = (await markerRes.json()) as PackMarker;
    if (!marker || marker.voice !== voice) {
      return { verified: false, verifiedAt: null };
    }

    // If manifest is available, confirm version and every required clip URL exists
    if (manifest) {
      const voiceInfo = manifest.voices?.[voice];
      if (!voiceInfo || !voiceInfo.complete || voiceInfo.files.length === 0) {
        return { verified: false, verifiedAt: null };
      }
      if (
        marker.version !== manifest.version ||
        marker.voiceId !== voiceInfo.voiceId ||
        marker.clipCount !== voiceInfo.files.length ||
        marker.totalBytes !== voiceInfo.totalBytes
      ) {
        return { verified: false, verifiedAt: null };
      }
      const cacheWithKeys = cache as Cache & { keys?: () => Promise<readonly Request[]> };
      if (typeof cacheWithKeys.keys === 'function' && typeof window !== 'undefined') {
        const cachedReqs = await cacheWithKeys.keys();
        const baseHref = window.location.href;
        const cachedUrlSet = new Set(
          cachedReqs.map(req => {
            try {
              return new URL(req.url, baseHref).href;
            } catch {
              return req.url;
            }
          })
        );
        for (const file of voiceInfo.files) {
          const expectedUrl = new URL(getClipUrl(voice, file.path), baseHref).href;
          if (!cachedUrlSet.has(expectedUrl)) {
            return { verified: false, verifiedAt: null };
          }
        }
      } else {
        const hits = await Promise.all(
          voiceInfo.files.map(file => cache.match(getClipUrl(voice, file.path)))
        );
        if (hits.some(hit => !hit)) {
          return { verified: false, verifiedAt: null };
        }
      }
    }

    return { verified: true, verifiedAt: marker.verifiedAt ?? null };
  } catch {
    return { verified: false, verifiedAt: null };
  }
}

async function verifyAllInstalledPacks(): Promise<void> {
  for (const voice of ['female', 'male'] as PreGeneratedVoice[]) {
    if (packStates[voice].status === 'downloading') continue;
    const { verified, verifiedAt } = await verifyPackCache(voice, audioManifest);
    packStates[voice] = {
      ...packStates[voice],
      status: verified ? 'verified' : 'not-downloaded',
      progress: verified ? 100 : 0,
      downloadedBytes: verified ? packStates[voice].totalBytes : 0,
      verifiedAt,
      error: null,
    };
  }
}

async function computeSha256Hex(buffer: ArrayBuffer): Promise<string | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  try {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

/**
 * Downloads a COMPLETE voice pack (`female` or `male`) into a staging cache,
 * verifies every single file's HTTP status, byte size, and SHA-256 integrity,
 * and ONLY commits to the verified bucket once 100% of files succeed.
 * Interrupted downloads keep verified staging files so retrying resumes cleanly.
 */
export async function downloadVoicePack(
  voice: PreGeneratedVoice
): Promise<{ ok: boolean; message: string }> {
  if (packStates[voice].status === 'downloading') {
    return { ok: false, message: 'Download already in progress.' };
  }

  const label = voice === 'female' ? 'Female' : 'Male';
  const manifest = await loadAudioManifest();
  const voiceInfo = manifest?.voices?.[voice];

  if (!manifest || !voiceInfo) {
    const message = `The ${label} Voice Pack manifest could not be loaded right now. Check your internet connection and try again.`;
    packStates[voice] = { ...packStates[voice], status: 'error', error: message };
    notifySubscribers();
    return { ok: false, message };
  }

  if (!voiceInfo.complete || voiceInfo.files.length < voiceInfo.expectedClipCount || voiceInfo.files.length === 0) {
    const message = `The complete ${label} Voice Pack is not yet ready on this build (${voiceInfo.clipCount} of ${voiceInfo.expectedClipCount} clips generated). You can still preview available clips online or use System Default offline.`;
    packStates[voice] = { ...packStates[voice], status: 'error', error: message };
    notifySubscribers();
    return { ok: false, message };
  }

  if (typeof caches === 'undefined') {
    const message = 'Offline audio downloads are not supported in this browser.';
    packStates[voice] = { ...packStates[voice], status: 'error', error: message };
    notifySubscribers();
    return { ok: false, message };
  }

  packStates[voice] = {
    ...packStates[voice],
    status: 'downloading',
    progress: 0,
    downloadedBytes: 0,
    totalBytes: voiceInfo.totalBytes,
    clipCount: voiceInfo.clipCount,
    expectedClipCount: voiceInfo.expectedClipCount,
    completeOnServer: true,
    error: null,
  };
  notifySubscribers();

  const tmpCacheName = getPackTmpCacheName(voice);
  const verifiedCacheName = getPackCacheName(voice);

  try {
    const tmpCache = await caches.open(tmpCacheName);
    let completedBytes = 0;

    // 1. Download and verify every file into staging cache (resuming already-valid entries)
    for (const file of voiceInfo.files) {
      const url = getClipUrl(voice, file.path);
      let stagedOk = false;

      const existingRes = await tmpCache.match(url);
      if (existingRes) {
        const existingBuf = await existingRes.arrayBuffer();
        if (existingBuf.byteLength === file.bytes) {
          const hex = await computeSha256Hex(existingBuf);
          if (!file.sha256 || !hex || hex === file.sha256) {
            stagedOk = true;
          }
        }
      }

      if (!stagedOk) {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error(`Failed to fetch ${file.id} (HTTP ${res.status})`);
        }
        const buf = await res.arrayBuffer();
        if (buf.byteLength !== file.bytes || buf.byteLength === 0) {
          throw new Error(`Size mismatch for ${file.id} (expected ${file.bytes}, got ${buf.byteLength})`);
        }
        const hex = await computeSha256Hex(buf);
        if (file.sha256 && hex && hex !== file.sha256) {
          throw new Error(`Integrity check failed for ${file.id}`);
        }
        await tmpCache.put(
          url,
          new Response(buf, {
            headers: {
              'Content-Type': 'audio/mpeg',
              'Content-Length': String(buf.byteLength),
            },
          })
        );
      }

      completedBytes += file.bytes;
      packStates[voice] = {
        ...packStates[voice],
        downloadedBytes: completedBytes,
        progress: Math.min(99, Math.round((completedBytes / voiceInfo.totalBytes) * 100)),
      };
      notifySubscribers();
    }

    // 2. Atomic promotion: copy all verified files into dedicated bucket, then write marker LAST
    await caches.delete(verifiedCacheName);
    const verifiedCache = await caches.open(verifiedCacheName);
    for (const file of voiceInfo.files) {
      const url = getClipUrl(voice, file.path);
      const stagedRes = await tmpCache.match(url);
      if (!stagedRes) {
        throw new Error(`Verification failed: missing staged file ${file.id}`);
      }
      await verifiedCache.put(url, stagedRes.clone());
    }

    const verifiedAt = new Date().toISOString();
    const marker: PackMarker = {
      voice,
      version: manifest.version,
      voiceId: voiceInfo.voiceId,
      clipCount: voiceInfo.files.length,
      totalBytes: voiceInfo.totalBytes,
      verifiedAt,
    };
    await verifiedCache.put(
      PACK_VERIFIED_MARKER,
      new Response(JSON.stringify(marker), {
        headers: { 'Content-Type': 'application/json' },
      })
    );

    // 3. Clean staging cache only after verified bucket is fully committed
    await caches.delete(tmpCacheName);

    packStates[voice] = {
      ...packStates[voice],
      status: 'verified',
      progress: 100,
      downloadedBytes: voiceInfo.totalBytes,
      verifiedAt,
      error: null,
    };
    notifySubscribers();

    return {
      ok: true,
      message: `${label} Voice Pack downloaded and verified for offline use (${formatBytes(voiceInfo.totalBytes)}).`,
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Download interrupted';
    const message = `${label} Voice Pack download did not complete (${detail}). Retry to resume cleanly. Partial files are never marked available offline.`;
    packStates[voice] = {
      ...packStates[voice],
      status: 'error',
      error: message,
    };
    notifySubscribers();
    return { ok: false, message };
  }
}

/**
 * Removes ONLY the specified voice pack (`female` or `male`) and its staging cache.
 * Never affects the other voice pack or essential app offline resources.
 */
export async function removeVoicePack(
  voice: PreGeneratedVoice
): Promise<{ ok: boolean; message: string }> {
  if (activeClipId && prefsState.voice === voice) {
    stopAllMathSpeech();
  }

  if (typeof caches !== 'undefined') {
    try {
      await Promise.all([
        caches.delete(getPackCacheName(voice)),
        caches.delete(getPackTmpCacheName(voice)),
      ]);
    } catch {
      // Ignore restricted cache environments
    }
  }

  packStates[voice] = {
    ...packStates[voice],
    status: 'not-downloaded',
    progress: 0,
    downloadedBytes: 0,
    verifiedAt: null,
    error: null,
  };
  notifySubscribers();

  const label = voice === 'female' ? 'Female' : 'Male';
  return {
    ok: true,
    message: `${label} Voice Pack removed from this device. Your lessons and progress remain saved.`,
  };
}

// =============================================================================
// 3. System Default Web Speech Helpers (no voice list picker exposed)
// =============================================================================

export function isWebSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getAvailableSystemVoices(): SpeechSynthesisVoice[] {
  if (!isWebSpeechSupported()) return [];
  try {
    const all = window.speechSynthesis.getVoices() || [];
    const usVoices = all.filter(v => /^en-us/i.test(v.lang));
    if (usVoices.length > 0) return usVoices;
    const english = all.filter(v => v.lang?.toLowerCase().startsWith('en'));
    return english.length > 0 ? english : all;
  } catch {
    return [];
  }
}

export function pickSystemVoice(_voiceChoice: VoiceChoice = 'system'): SpeechSynthesisVoice | null {
  const voices = getAvailableSystemVoices();
  if (voices.length === 0) return null;
  const preferred = voices.find(v => v.default && /^en/i.test(v.lang));
  return preferred ?? voices[0] ?? null;
}

// =============================================================================
// 4. Playback Controller (Play / Pause / Replay / Simple Progress Indicator)
// =============================================================================

type Subscriber = (snap: MathSpeechSnapshot) => void;
const subscribers = new Set<Subscriber>();

let prefsState: MathSpeechPreferences = getMathSpeechPreferences();
let activeClipId: string | null = null;
let lastClipId: string | null = null;
let lastRawText = '';
let playbackStatus: PlaybackStatus = 'idle';
let playbackProgress = 0;
let playbackCurrentTime = 0;
let playbackDuration = 0;
let errorMessage: string | null = null;
let noticeMessage: string | null = null;
let activeAudioEl: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeRunToken = 0;
let activeOnEnd: (() => void) | undefined;

if (typeof window !== 'undefined') {
  void loadAudioManifest();
}

function getSnapshot(): MathSpeechSnapshot {
  return {
    activeClipId,
    status: playbackStatus,
    progress: playbackProgress,
    currentTime: playbackCurrentTime,
    duration: playbackDuration,
    error: errorMessage,
    notice: noticeMessage,
    manifestLoaded,
    manifest: audioManifest,
    packStates: {
      female: { ...packStates.female },
      male: { ...packStates.male },
    },
    prefs: { ...prefsState },
  };
}

function notifySubscribers(): void {
  const snap = getSnapshot();
  subscribers.forEach(fn => fn(snap));
}

function cleanupAudioElement(): void {
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.ontimeupdate = null;
      activeAudioEl.onloadedmetadata = null;
      activeAudioEl.onended = null;
      activeAudioEl.onerror = null;
      activeAudioEl.src = '';
    } catch {
      // Ignore teardown quirks
    }
    activeAudioEl = null;
  }
  if (activeObjectUrl) {
    try {
      URL.revokeObjectURL(activeObjectUrl);
    } catch {
      // Ignore revoke quirks
    }
    activeObjectUrl = null;
  }
}

export function stopAllMathSpeech(): void {
  activeRunToken++;
  activeOnEnd = undefined;
  cleanupAudioElement();
  if (isWebSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser quirks
    }
  }
  activeClipId = null;
  playbackStatus = 'idle';
  playbackProgress = 0;
  playbackCurrentTime = 0;
  playbackDuration = 0;
  errorMessage = null;
  notifySubscribers();
}

export function updateMathSpeechPreferences(
  next: Partial<MathSpeechPreferences>
): MathSpeechPreferences {
  const nextVoice = next.voice ?? prefsState.voice;
  const nextSpeed = next.speed !== undefined ? normalizeSpeechSpeed(next.speed) : prefsState.speed;
  prefsState = { voice: nextVoice, speed: nextSpeed };
  saveMathSpeechPreferences(prefsState);
  if (activeAudioEl) {
    try {
      activeAudioEl.playbackRate = nextSpeed;
    } catch {
      // Ignore browser playbackRate quirks
    }
  }
  errorMessage = null;
  noticeMessage = null;
  notifySubscribers();
  return prefsState;
}

export function clearMathSpeechNotice(): void {
  noticeMessage = null;
  errorMessage = null;
  notifySubscribers();
}

function playViaSystemVoice(
  spokenText: string,
  runToken: number,
  speed: SpeechSpeed,
  onEnd?: () => void,
  onError?: () => void
): boolean {
  if (!isWebSpeechSupported() || !spokenText) {
    errorMessage = 'Speech synthesis is not available on this device.';
    activeClipId = null;
    playbackStatus = 'idle';
    notifySubscribers();
    onError?.();
    return false;
  }
  try {
    const ttsText = prepareTextForTts(spokenText);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(ttsText);
    const preferred = pickSystemVoice('system');
    if (preferred) {
      utterance.voice = preferred;
      utterance.lang = preferred.lang || 'en-US';
    } else {
      utterance.lang = 'en-US';
    }
    const clampedRate = Math.min(2, Math.max(0.5, Math.round(OPTIMAL_SYSTEM_RATE * speed * 100) / 100));
    utterance.rate = clampedRate;
    utterance.pitch = 1.0;

    // Estimate simple duration so progress indicator still advances cleanly for System Default
    const estWords = spokenText.split(/\s+/).filter(Boolean).length;
    const estDuration = Math.max(1.2, estWords / (2.4 * speed));
    playbackDuration = estDuration;
    playbackCurrentTime = 0;
    playbackProgress = 0;

    utterance.onboundary = ev => {
      if (runToken !== activeRunToken) return;
      if (typeof ev.charIndex === 'number' && spokenText.length > 0) {
        const frac = Math.min(0.98, ev.charIndex / spokenText.length);
        playbackProgress = frac;
        playbackCurrentTime = frac * estDuration;
        notifySubscribers();
      }
    };
    utterance.onend = () => {
      if (runToken !== activeRunToken) return;
      playbackProgress = 1;
      playbackCurrentTime = estDuration;
      activeClipId = null;
      playbackStatus = 'idle';
      notifySubscribers();
      onEnd?.();
    };
    utterance.onerror = () => {
      if (runToken !== activeRunToken) return;
      activeClipId = null;
      playbackStatus = 'idle';
      errorMessage = 'System Default voice could not play this clip on this device.';
      notifySubscribers();
      onError?.();
    };
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
    playbackStatus = 'playing';
    notifySubscribers();
    return true;
  } catch {
    errorMessage = 'System Default voice could not start.';
    activeClipId = null;
    playbackStatus = 'idle';
    notifySubscribers();
    onError?.();
    return false;
  }
}

function playAudioSource(
  src: string,
  expectedDuration: number,
  runToken: number,
  speed: SpeechSpeed,
  onEnd?: () => void,
  onError?: (errMsg: string) => void
): boolean {
  if (typeof Audio === 'undefined') {
    onError?.('Audio playback is not supported in this environment.');
    return false;
  }

  cleanupAudioElement();
  const audio = new Audio();
  audio.preload = 'auto';
  audio.playbackRate = speed;
  activeAudioEl = audio;
  activeOnEnd = onEnd;
  playbackDuration = expectedDuration || 0;
  playbackCurrentTime = 0;
  playbackProgress = 0;

  audio.onloadedmetadata = () => {
    if (runToken !== activeRunToken) return;
    audio.playbackRate = prefsState.speed;
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      playbackDuration = audio.duration;
      notifySubscribers();
    }
  };
  audio.ontimeupdate = () => {
    if (runToken !== activeRunToken) return;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : playbackDuration;
    playbackCurrentTime = audio.currentTime || 0;
    playbackProgress = dur > 0 ? Math.min(1, playbackCurrentTime / dur) : 0;
    notifySubscribers();
  };
  audio.onended = () => {
    if (runToken !== activeRunToken) return;
    cleanupAudioElement();
    playbackProgress = 1;
    activeClipId = null;
    playbackStatus = 'idle';
    notifySubscribers();
    onEnd?.();
  };
  audio.onerror = () => {
    if (runToken !== activeRunToken) return;
    cleanupAudioElement();
    activeClipId = null;
    playbackStatus = 'idle';
    const msg = 'Audio clip could not be played. Check your connection or download the complete voice pack in Settings.';
    errorMessage = msg;
    notifySubscribers();
    onError?.(msg);
  };

  audio.src = src;
  void audio
    .play()
    .then(() => {
      if (runToken !== activeRunToken) return;
      audio.playbackRate = prefsState.speed;
      playbackStatus = 'playing';
      notifySubscribers();
    })
    .catch(() => {
      if (runToken !== activeRunToken) return;
      cleanupAudioElement();
      activeClipId = null;
      playbackStatus = 'idle';
      errorMessage = 'Tap Play again to start audio playback.';
      notifySubscribers();
      onError?.('Tap Play again to start audio playback.');
    });

  return true;
}

/**
 * Resolves a pre-generated Female/Male clip strictly according to the offline rules:
 *  - If complete pack is verified locally -> serve from verified Cache API bucket.
 *  - Else if online -> stream directly with `cache: 'no-store'` (NEVER cached offline!).
 *  - Else if offline -> fail honestly with a clear message (NEVER silently switch voice!).
 */
async function resolvePreGeneratedClip(
  voice: PreGeneratedVoice,
  clipId: string
): Promise<
  | { ok: true; url: string; objectUrl?: string; durationSec: number }
  | { ok: false; message: string; onlineUngenerated?: boolean }
> {
  const label = voice === 'female' ? 'Female' : 'Male';
  const manifest = await loadAudioManifest();
  const fileEntry = manifest?.voices?.[voice]?.files?.find(f => f.id === clipId);

  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  // Check if COMPLETE verified pack exists locally
  const packVerified = packStates[voice].status === 'verified' || (await verifyPackCache(voice, manifest)).verified;

  if (packVerified && fileEntry && typeof caches !== 'undefined') {
    const cache = await caches.open(getPackCacheName(voice));
    const hit = await cache.match(getClipUrl(voice, fileEntry.path));
    if (hit) {
      const blob = await hit.blob();
      const objUrl = URL.createObjectURL(blob);
      return { ok: true, url: objUrl, objectUrl: objUrl, durationSec: fileEntry.durationSec };
    }
  }

  // Offline without verified complete pack: NEVER silently switch voices!
  if (isOffline) {
    return {
      ok: false,
      message: `You are offline. Download the complete ${label} Voice Pack in Settings to listen offline.`,
    };
  }

  // Online streaming: if clip isn't pre-generated yet, tell caller so it can play via device voice online
  if (!fileEntry) {
    return {
      ok: false,
      onlineUngenerated: true,
      message: `Pre-generated ${label} audio for this clip is not ready yet. Playing with your device voice instead.`,
    };
  }

  // Stream directly from network WITHOUT writing into any offline cache
  const directUrl = getClipUrl(voice, fileEntry.path);
  return { ok: true, url: directUrl, durationSec: fileEntry.durationSec };
}

export async function playMathSpeech(
  clipId: string,
  rawText: string,
  options?: {
    onEnd?: () => void;
    onError?: () => void;
    prefsOverride?: MathSpeechPreferences;
  }
): Promise<boolean> {
  stopAllMathSpeech();
  const runToken = ++activeRunToken;
  const rawPrefs = options?.prefsOverride;
  const prefs: MathSpeechPreferences = rawPrefs
    ? {
        voice: rawPrefs.voice ?? prefsState.voice,
        speed: normalizeSpeechSpeed(rawPrefs.speed ?? prefsState.speed),
      }
    : prefsState;

  activeClipId = clipId;
  lastClipId = clipId;
  lastRawText = rawText;
  errorMessage = null;
  noticeMessage = null;
  playbackProgress = 0;
  playbackCurrentTime = 0;
  playbackDuration = 0;
  playbackStatus = 'loading';
  notifySubscribers();

  // System Default: browser Web Speech with shared Stage 1 normalizer
  if (prefs.voice === 'system') {
    const normalized = await normalizeMathToSpeech(rawText, OPTIMAL_MATH_STYLE);
    if (runToken !== activeRunToken) return false;
    return playViaSystemVoice(normalized, runToken, prefs.speed, options?.onEnd, options?.onError);
  }

  // Pre-generated Female / Male voice
  const resolved = await resolvePreGeneratedClip(prefs.voice, clipId);
  if (runToken !== activeRunToken) {
    if (resolved.ok && resolved.objectUrl) URL.revokeObjectURL(resolved.objectUrl);
    return false;
  }

  if (!resolved.ok) {
    // While ONLINE only: if a specific pre-generated MP3 clip hasn't been built yet,
    // play the normalized narration right away with a clear honest notice (never leave Play dead).
    if (resolved.onlineUngenerated && isWebSpeechSupported()) {
      const normalized = await normalizeMathToSpeech(rawText, OPTIMAL_MATH_STYLE);
      if (runToken !== activeRunToken) return false;
      noticeMessage = resolved.message;
      notifySubscribers();
      return playViaSystemVoice(normalized, runToken, prefs.speed, options?.onEnd, options?.onError);
    }

    activeClipId = null;
    playbackStatus = 'idle';
    errorMessage = resolved.message;
    noticeMessage = resolved.message;
    notifySubscribers();
    options?.onError?.();
    return false;
  }

  if (resolved.objectUrl) {
    activeObjectUrl = resolved.objectUrl;
  }

  return playAudioSource(resolved.url, resolved.durationSec, runToken, prefs.speed, options?.onEnd, () => {
    options?.onError?.();
  });
}

export function pauseMathSpeech(): void {
  if (activeAudioEl && playbackStatus === 'playing') {
    activeAudioEl.pause();
    playbackStatus = 'paused';
    notifySubscribers();
    return;
  }
  if (isWebSpeechSupported() && playbackStatus === 'playing') {
    try {
      window.speechSynthesis.pause();
      playbackStatus = 'paused';
      notifySubscribers();
    } catch {
      // Ignore quirks
    }
  }
}

export function resumeMathSpeech(): void {
  if (activeAudioEl && playbackStatus === 'paused') {
    void activeAudioEl.play();
    playbackStatus = 'playing';
    notifySubscribers();
    return;
  }
  if (isWebSpeechSupported() && playbackStatus === 'paused') {
    try {
      window.speechSynthesis.resume();
      playbackStatus = 'playing';
      notifySubscribers();
    } catch {
      // Ignore quirks
    }
  }
}

export function togglePlayPauseMathSpeech(clipId: string, rawText: string): void {
  if (activeClipId === clipId) {
    if (playbackStatus === 'playing') {
      pauseMathSpeech();
      return;
    }
    if (playbackStatus === 'paused') {
      resumeMathSpeech();
      return;
    }
  }
  void playMathSpeech(clipId, rawText);
}

export function replayMathSpeech(clipId?: string, rawText?: string): void {
  const id = clipId ?? lastClipId;
  const text = rawText ?? lastRawText;
  if (id && text) {
    void playMathSpeech(id, text);
  }
}

export function subscribeMathSpeech(fn: Subscriber): () => void {
  subscribers.add(fn);
  fn(getSnapshot());
  return () => {
    subscribers.delete(fn);
  };
}

export function useMathSpeechPlayer(resetKey?: string, watchClipId?: string) {
  const [snapshot, setSnapshot] = useState<MathSpeechSnapshot>(() => getSnapshot());
  const prevWatchedRef = useRef<{
    activeClipId: string | null;
    voice: VoiceChoice;
    speed: SpeechSpeed;
    manifestLoaded: boolean;
    femaleStatus: PackStatus;
    maleStatus: PackStatus;
    femaleProgress: number;
    maleProgress: number;
  }>({
    activeClipId: snapshot.activeClipId,
    voice: snapshot.prefs.voice,
    speed: snapshot.prefs.speed,
    manifestLoaded: snapshot.manifestLoaded,
    femaleStatus: snapshot.packStates.female.status,
    maleStatus: snapshot.packStates.male.status,
    femaleProgress: snapshot.packStates.female.progress,
    maleProgress: snapshot.packStates.male.progress,
  });

  useEffect(() => {
    return subscribeMathSpeech(next => {
      if (watchClipId !== undefined) {
        const prev = prevWatchedRef.current;
        const wasActive = prev.activeClipId === watchClipId;
        const isActive = next.activeClipId === watchClipId;
        const metaChanged =
          prev.voice !== next.prefs.voice ||
          prev.speed !== next.prefs.speed ||
          prev.manifestLoaded !== next.manifestLoaded ||
          prev.femaleStatus !== next.packStates.female.status ||
          prev.maleStatus !== next.packStates.male.status ||
          prev.femaleProgress !== next.packStates.female.progress ||
          prev.maleProgress !== next.packStates.male.progress;

        prevWatchedRef.current = {
          activeClipId: next.activeClipId,
          voice: next.prefs.voice,
          speed: next.prefs.speed,
          manifestLoaded: next.manifestLoaded,
          femaleStatus: next.packStates.female.status,
          maleStatus: next.packStates.male.status,
          femaleProgress: next.packStates.female.progress,
          maleProgress: next.packStates.male.progress,
        };

        if (!wasActive && !isActive && !metaChanged) {
          return;
        }
      }
      setSnapshot(next);
    });
  }, [watchClipId]);

  useEffect(() => {
    if (resetKey !== undefined) {
      stopAllMathSpeech();
    }
  }, [resetKey]);

  const playOrToggle = useCallback((clipId: string, rawText: string) => {
    togglePlayPauseMathSpeech(clipId, rawText);
  }, []);

  const isSupported =
    snapshot.prefs.voice !== 'system' || isWebSpeechSupported();

  return {
    ...snapshot,
    isSupported,
    play: playMathSpeech,
    playOrToggle,
    pause: pauseMathSpeech,
    resume: resumeMathSpeech,
    replay: replayMathSpeech,
    stop: stopAllMathSpeech,
    downloadPack: downloadVoicePack,
    removePack: removeVoicePack,
    updatePrefs: updateMathSpeechPreferences,
    clearNotice: clearMathSpeechNotice,
    refreshManifest: () => loadAudioManifest(true),
  };
}
