// オフライン対応（サービスワーカー）
// 一度開けば、電波がない場所でも計算機が使えるようにファイルを端末に保存します。
const CACHE_NAME = "gamma-calc-v2";
const PREVIOUS_CACHE = "gamma-calc-v1";
const FILES = [
  ".",
  "index.html",
  "manifest.webmanifest",
  "icons/icon180.png",
  "icons/icon192.png",
  "icons/icon512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES.map((file) => new Request(new URL(file, self.registration.scope), { cache: "reload" })))).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.delete(PREVIOUS_CACHE).then(() => self.clients.claim())
  );
});

// ネット優先・失敗したら保存済みを使う（更新が反映されやすい方式）
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (!FILES.some((file) => new URL(file, self.registration.scope).href === url.origin + url.pathname)) return;
  event.respondWith(
    fetch(event.request, { cache: "no-cache" })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          const key = url.origin + url.pathname;
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(key, copy)).catch(() => {}));
        }
        return res;
      })
      .catch(() => caches.open(CACHE_NAME).then((cache) => cache.match(url.origin + url.pathname)))
  );
});
