'use strict';
const PREFIX = 'messalino-beta-v38-';
const CACHE = PREFIX + 'local-2';
const ASSETS = ['./index.html','./archive.js','./app.js','./pwa.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))));
self.addEventListener('activate', event => event.waitUntil((async () => {
  // CacheStorage is shared by all project sites at gfantola.github.io.
  for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url), base = new URL(self.registration.scope);
  if (request.method !== 'GET' || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === new URL('./index.html',base).pathname)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(new URL('./index.html',base))).then(hit => hit || fetch(request)));
  } else if (ASSETS.some(asset => new URL(asset,base).href === url.href)) {
    event.respondWith(caches.open(CACHE).then(cache => cache.match(request)).then(hit => hit || fetch(request)));
  }
});
