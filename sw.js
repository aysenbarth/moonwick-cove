'use strict';

const CACHE_NAME = 'moonwick-cove-pwa-v3';
const CACHE_PREFIX = 'moonwick-cove-pwa-';

const APP_ROOT = '/moonwick-cove/';
const AUDIO_URL = '/moonwick-cove/assets/audio/moonwick-cove-theme.mp3';

const APP_SHELL = [
  '/moonwick-cove/',
  '/moonwick-cove/manifest.webmanifest',
  '/moonwick-cove/assets/icons/icon-192.png',
  '/moonwick-cove/assets/icons/icon-512.png',
  '/moonwick-cove/assets/icons/icon-512-maskable.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);

    // Die App-Grunddateien müssen vollständig gespeichert werden.
    await cache.addAll(APP_SHELL);

    // Die Musik ist optional: Ein Audio-Fehler darf die Installation
    // der App nicht verhindern.
    try {
      const response = await fetch(AUDIO_URL, { cache: 'reload' });

      if (response.ok && response.status === 200) {
        await cache.put(AUDIO_URL, response);
      }
    } catch (error) {
      // Die Musik kann später bei erfolgreichem Netzwerkzugriff
      // nachgeladen und zwischengespeichert werden.
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key))
    );
  })());
});

async function cachedAudioResponse(request, cache) {
  const cached = await cache.match(AUDIO_URL);

  if (!cached) {
    return Response.error();
  }

  const range = request.headers.get('Range');

  if (!range) {
    return cached;
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);

  if (!match) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': 'bytes */0' }
    });
  }

  const buffer = await cached.arrayBuffer();
  const total = buffer.byteLength;

  let start;
  let end;

  if (match[1] === '') {
    const suffixLength = Number(match[2]);
    start = Math.max(total - suffixLength, 0);
    end = total - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  }

  if (start >= total || start > end) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${total}` }
    });
  }

  const body = buffer.slice(start, end + 1);

  return new Response(body, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Length': String(body.byteLength),
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Accept-Ranges': 'bytes'
    }
  });
}

// Verhindert parallele vollständige Downloads bei mehreren Range-Anfragen.
let audioCachePromise = null;

function cacheFullAudio() {
  if (!audioCachePromise) {
    audioCachePromise = (async () => {
      const cache = await caches.open(CACHE_NAME);

      if (await cache.match(AUDIO_URL)) {
        return;
      }

      const response = await fetch(AUDIO_URL, { cache: 'reload' });

      if (response.ok && response.status === 200) {
        await cache.put(AUDIO_URL, response);
      }
    })()
      .catch(() => {
        // Ein fehlgeschlagener Hintergrunddownload darf
        // die normale Audiowiedergabe nicht beeinträchtigen.
      })
      .finally(() => {
        audioCachePromise = null;
      });
  }

  return audioCachePromise;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  // Ausschließlich dieselbe Herkunft und den eigenen App-Pfad behandeln.
  if (url.origin !== self.location.origin ||
      !url.pathname.startsWith(APP_ROOT)) {
    return;
  }

  // Navigation: Netzwerk zuerst, Offline-Fallback auf die App-Shell.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);

        // Offline-Kopie bei jedem erfolgreichen Online-Start erneuern.
        if (response.ok && (url.pathname === APP_ROOT || url.pathname === APP_ROOT + 'index.html')) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.put(APP_ROOT, copy)));
        }

        return response;
      } catch (error) {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match('/moonwick-cove/')) ||
               Response.error();
      }
    })());
    return;
  }

  // Musik: Range-Anfragen unterstützen und vollständige MP3 cachen.
  if (url.pathname === AUDIO_URL) {
    const isRangeRequest = request.headers.has('Range');

    // Bei Range-Anfragen zusätzlich den vollständigen Audiotrack
    // im Hintergrund speichern. waitUntil hält den Worker aktiv.
    if (isRangeRequest) {
      event.waitUntil(cacheFullAudio());
    }

    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);

      if (isRangeRequest) {
        try {
          return await fetch(request);
        } catch (error) {
          return cachedAudioResponse(request, cache);
        }
      }

      const cached = await cache.match(AUDIO_URL);
      if (cached) {
        return cached;
      }

      try {
        const response = await fetch(request);

        if (response.ok && response.status === 200) {
          await cache.put(AUDIO_URL, response.clone());
        }

        return response;
      } catch (error) {
        return Response.error();
      }
    })());
    return;
  }

  // Manifest und Icons: Cache zuerst, Netzwerk als Rückfall.
  if (APP_SHELL.includes(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request);

      if (cached) {
        return cached;
      }

      return fetch(request);
    })());
  }
});
