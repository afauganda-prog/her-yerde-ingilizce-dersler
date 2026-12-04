// Her Yerde İngilizce: internetsiz çalışma
var CACHE = "hyi-v7";
var SHELL = ["./", "index.html", "app.js", "lessons.json", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
// Önce internetten dene (yeni dersler ve güncellemeler gelsin), olmazsa kayıtlı kopyayı ver
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r && r.ok) { var cp = r.clone(); var key = e.request.url.split("?")[0]; caches.open(CACHE).then(function (c) { c.put(key, cp); }); }
    return r;
  }).catch(function () { return caches.match(e.request.url.split("?")[0]).then(function (m) { return m || caches.match("index.html"); }); }));
});
