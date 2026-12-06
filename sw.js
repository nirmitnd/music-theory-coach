const C = "mtc-v2";
const ASSETS = ["./", "./index.html", "./content.js", "./engine.js", "./ui.js", "./manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (u.hostname === "cdn.jsdelivr.net") { e.respondWith(fetch(e.request)); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { caches.open(C).then(c => c.put(e.request, n.clone())); return n; })));
});
