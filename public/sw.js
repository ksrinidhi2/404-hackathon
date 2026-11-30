const CACHE_NAME = 'hotel-404-v14';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/images/hotel-exterior.jpg',
  '/images/reception-hall-wide.png',
  '/images/reception-hall.jpg',
  '/images/receptionist-closeup.jpg',
  '/images/room-key-hand.jpg',
  '/images/corridor.jpg',
  '/images/room-404-door.jpg',
  '/images/bedroom.jpg',
  '/images/room-404-wide.png',
  '/images/bedside-crouch.jpg',
  '/images/door-closeup-closed.jpg',
  '/images/door-open-light.jpg',
  '/images/object-guestbook-closeup.jpg',
  '/images/object-underbed-closeup.jpg',
  '/images/window-silhouette.jpg',
  '/audio/ambient-wind.wav',
  '/audio/rain-exterior.wav',
  '/audio/distant-thunder.wav',
  '/audio/floorboard-creak.wav',
  '/audio/enter-transition.wav',
  '/audio/reception-ambience.wav',
  '/audio/typewriter-tick.wav',
  '/audio/key-collect.wav',
  '/audio/corridor-footsteps.wav',
  '/audio/corridor-whisper.wav',
  '/audio/door-unlock.wav',
  '/audio/door-creak.wav',
  '/audio/door-close-lock.wav',
  '/audio/door-knock.wav',
  '/audio/reception-bell.wav',
  '/audio/bedroom-ambience.wav',
  '/audio/page-turn.wav',
  '/audio/mirror-shimmer.wav',
  '/audio/clock-chime-error.wav',
  '/audio/clock-tick-normal.wav',
  '/audio/clock-tick-distorted.wav',
  '/audio/power-down.wav',
  '/audio/telephone-ring.wav',
  '/audio/telephone-transmission.wav',
  '/audio/telephone-static.wav',
  '/audio/box-unlock.wav',
  '/audio/mechanical-click.wav',
  '/audio/recorder-tape-hiss.wav',
  '/audio/key-snap.wav',
  '/audio/key-restored.wav',
  '/audio/ending-light.wav',
  '/audio/ending-peaceful.wav',
  '/images/hotel-exterior-mobile.png',
  '/images/room-key-mobile.png',
  '/images/underbed-mobile.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => (key !== CACHE_NAME ? caches.delete(key) : null))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return response;
      });
    })
  );
});
