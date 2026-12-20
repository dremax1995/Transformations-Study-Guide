import { afterEach, describe, expect, it } from 'vitest';
import {
  AudioManifest,
  formatBytes,
  getClipUrl,
  getPackCacheName,
  getPackTmpCacheName,
  PACK_VERIFIED_MARKER,
  removeVoicePack,
  verifyPackCache,
} from './mathSpeechService';

/** Minimal in-memory CacheStorage mock for testing strict bucket isolation & verification. */
function installMockCaches() {
  const buckets = new Map<string, Map<string, Response>>();

  const makeCache = (name: string) => {
    if (!buckets.has(name)) buckets.set(name, new Map());
    const store = buckets.get(name)!;
    return {
      match: async (req: RequestInfo | URL) => {
        const key = typeof req === 'string' ? req : req.toString();
        const found = store.get(key);
        return found ? found.clone() : undefined;
      },
      put: async (req: RequestInfo | URL, res: Response) => {
        const key = typeof req === 'string' ? req : req.toString();
        store.set(key, res.clone());
      },
      delete: async (req: RequestInfo | URL) => {
        const key = typeof req === 'string' ? req : req.toString();
        return store.delete(key);
      },
    };
  };

  const mockStorage = {
    open: async (name: string) => makeCache(name),
    keys: async () => Array.from(buckets.keys()),
    delete: async (name: string) => buckets.delete(name),
    has: async (name: string) => buckets.has(name),
    match: async () => undefined,
  };

  Object.defineProperty(globalThis, 'caches', {
    value: mockStorage,
    configurable: true,
    writable: true,
  });

  return buckets;
}

const sampleManifest: AudioManifest = {
  version: '1.0.0',
  generatedAt: '2026-12-19T00:00:00Z',
  engine: 'onnx-community/Kokoro-82M-v1.0-ONNX',
  engineLicence: 'Apache-2.0',
  format: 'audio/mpeg',
  expectedClipCount: 2,
  clips: {
    'clip-1': { lessonId: 'intro', kind: 'notes', path: 'intro/clip-1.mp3', textHash: 'aaa' },
    'clip-2': { lessonId: 'intro', kind: 'tips', path: 'intro/clip-2.mp3', textHash: 'bbb' },
  },
  voices: {
    female: {
      voiceId: 'af_heart',
      label: 'Female',
      licence: 'Apache-2.0',
      complete: true,
      clipCount: 2,
      expectedClipCount: 2,
      totalBytes: 200,
      totalDurationSec: 5,
      files: [
        { id: 'clip-1', lessonId: 'intro', path: 'intro/clip-1.mp3', bytes: 100, sha256: 'x', textHash: 'aaa', durationSec: 2.5 },
        { id: 'clip-2', lessonId: 'intro', path: 'intro/clip-2.mp3', bytes: 100, sha256: 'y', textHash: 'bbb', durationSec: 2.5 },
      ],
    },
    male: {
      voiceId: 'am_puck',
      label: 'Male',
      licence: 'Apache-2.0',
      complete: true,
      clipCount: 2,
      expectedClipCount: 2,
      totalBytes: 200,
      totalDurationSec: 5,
      files: [
        { id: 'clip-1', lessonId: 'intro', path: 'intro/clip-1.mp3', bytes: 100, sha256: 'x', textHash: 'aaa', durationSec: 2.5 },
        { id: 'clip-2', lessonId: 'intro', path: 'intro/clip-2.mp3', bytes: 100, sha256: 'y', textHash: 'bbb', durationSec: 2.5 },
      ],
    },
  },
};

describe('voicePackManager — Separate Buckets & Complete Integrity Rules', () => {
  afterEach(() => {
    delete (globalThis as { caches?: unknown }).caches;
  });

  it('uses isolated Cache API bucket names for Female and Male packs', () => {
    expect(getPackCacheName('female')).toBe('csec-audio-female-v1');
    expect(getPackCacheName('male')).toBe('csec-audio-male-v1');
    expect(getPackTmpCacheName('female')).toBe('csec-audio-tmp-female-v1');
    expect(getPackTmpCacheName('male')).toBe('csec-audio-tmp-male-v1');
  });

  it('rejects partial/unverified packs missing marker or missing any clip file', async () => {
    const buckets = installMockCaches();
    const fCache = await caches.open(getPackCacheName('female'));
    // Put only 1 of 2 clips and NO marker
    await fCache.put(getClipUrl('female', 'intro/clip-1.mp3'), new Response('audio1'));
    expect((await verifyPackCache('female', sampleManifest)).verified).toBe(false);

    // Even with a marker, missing clip-2 must fail verification
    await fCache.put(
      PACK_VERIFIED_MARKER,
      new Response(
        JSON.stringify({
          voice: 'female',
          version: '1.0.0',
          voiceId: 'af_heart',
          clipCount: 2,
          totalBytes: 200,
          verifiedAt: '2026-12-19T00:00:00Z',
        })
      )
    );
    expect((await verifyPackCache('female', sampleManifest)).verified).toBe(false);

    // Once ALL required files exist, verification succeeds
    await fCache.put(getClipUrl('female', 'intro/clip-2.mp3'), new Response('audio2'));
    expect((await verifyPackCache('female', sampleManifest)).verified).toBe(true);

    // Temporary staging bucket is untouched
    expect(buckets.has(getPackTmpCacheName('female'))).toBe(false);
  });

  it('removes Female pack independently without touching Male pack or app cache', async () => {
    const buckets = installMockCaches();
    const appCache = await caches.open('csec-transformations-v4');
    await appCache.put('/index.html', new Response('<html></html>'));

    const fCache = await caches.open(getPackCacheName('female'));
    await fCache.put(getClipUrl('female', 'intro/clip-1.mp3'), new Response('f1'));
    const fTmp = await caches.open(getPackTmpCacheName('female'));
    await fTmp.put(getClipUrl('female', 'intro/clip-1.mp3'), new Response('f1tmp'));

    const mCache = await caches.open(getPackCacheName('male'));
    await mCache.put(getClipUrl('male', 'intro/clip-1.mp3'), new Response('m1'));

    await removeVoicePack('female');

    expect(buckets.has(getPackCacheName('female'))).toBe(false);
    expect(buckets.has(getPackTmpCacheName('female'))).toBe(false);
    expect(buckets.has(getPackCacheName('male'))).toBe(true);
    expect(buckets.has('csec-transformations-v4')).toBe(true);
  });

  it('formats download sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 MB');
    expect(formatBytes(61440)).toBe('60 KB');
    expect(formatBytes(8703180)).toBe('8.3 MB');
  });
});
