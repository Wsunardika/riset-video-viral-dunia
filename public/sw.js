const CACHE = "video-viral-v1";
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([".", "index.html", "style.css", "app.js", "manifest.webmanifest", "icon.svg"]))));
self.addEventListener("fetch", e => {
  if (e.request.url.includes("/api/")) return; // API selalu dari jaringan
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
