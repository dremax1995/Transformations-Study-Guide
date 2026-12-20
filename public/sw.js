/**
 * Service Worker for CSEC Transformations Studio
 * Provides reliable offline caching for lessons, coordinate grids, and KaTeX math formulas.
 *
 * Strict Voice Pack Isolation:
 *  - Verified complete Female pack lives ONLY in `csec-audio-female-v1`
 *  - Verified complete Male pack lives ONLY in `csec-audio-male-v1`
 *  - Temporary staging caches (`csec-audio-tmp-*`) are never served directly
 *  - Streamed online audio clips are NEVER cached into any offline bucket
 */

const CACHE_NAME = 'csec-transformations-v4';
const AUDIO_FEMALE_CACHE = 'csec-audio-female-v1';
const AUDIO_MALE_CACHE = 'csec-audio-male-v1';
const PACK_VERIFIED_MARKER = '/.pack-verified.json';

const PRESERVED_CACHES = new Set([
  CACHE_NAME,
  AUDIO_FEMALE_CACHE,
  AUDIO_MALE_CACHE,
  'csec-audio-tmp-female-v1',
  'csec-audio-tmp-male-v1',
]);

const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './apple-touch-icon.png',
  './pwa-192x192.png',
  './pwa-512x512.png',
  './pwa-maskable-512x512.png',
  './sre-mathmaps/base.json',
  './sre-mathmaps/en.json',
];

// Install: pre-cache critical shell assets (never auto-download voice packs!)
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('Non-fatal pre-cache failure:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate: clean up obsolete app shell caches WITHOUT removing verified voice packs
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (!PRESERVED_CACHES.has(key)) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch handler
self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') {
    return;
  }

  // Handle pre-generated audio clips STRICTLY without partial offline caching
  const audioMatch = url.pathname.match(/\/audio\/(female|male)\/.+\.mp3$/i);
  if (url.origin === self.location.origin && audioMatch) {
    const voice = audioMatch[1].toLowerCase();
    const bucketName = voice === 'female' ? AUDIO_FEMALE_CACHE : AUDIO_MALE_CACHE;

    event.respondWith(
      (async () => {
        try {
          const bucket = await caches.open(bucketName);
          const marker = await bucket.match(PACK_VERIFIED_MARKER);
          if (marker) {
            const cachedClip = await bucket.match(request);
            if (cachedClip) return cachedClip;
          }
        } catch {
          // Proceed to network streaming
        }

        // Stream directly without persisting into any offline cache
        return fetch(request, { cache: 'no-store' }).catch(() => {
          return new Response(
            `Offline: Complete ${voice} voice pack is required for offline playback.`,
            { status: 503, headers: { 'Content-Type': 'text/plain' } }
          );
        });
      })()
    );
    return;
  }

  // Audio manifest: network-first so updates are picked up, fallback to app cache offline
  if (url.origin === self.location.origin && url.pathname.endsWith('/audio/manifest.json')) {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || new Response('', { status: 503, statusText: 'Manifest unavailable offline' });
        })
    );
    return;
  }

  // Handle navigation requests (SPA HTML entry)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const fallback = await caches.match('./index.html');
          return fallback || new Response('Offline: Page not available', { status: 503, headers: { 'Content-Type': 'text/plain' } });
        })
    );
    return;
  }

  // Cross-origin fonts/images: Cache-First
  if (url.origin !== self.location.origin || request.destination === 'font' || request.destination === 'image') {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return networkResponse;
        }).catch(() => {
          return new Response('', { status: 408, statusText: 'Request timed out' });
        });
      })
    );
    return;
  }

  // Same-origin JS/CSS/static: Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
