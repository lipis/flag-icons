// Keeps the game working without a connection. The page itself adds the flags
// to the same cache, see saveForOffline() in game.js.

const CACHE = "flag-the-world-1";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const PATIENCE = 4000;
const FILES = [
  "./",
  "style.css",
  "game.js",
  "globe.js",
  "quiz.js",
  "progress.js",
  "countries.js",
  "world.json",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        cache.addAll(
          FILES.map((file) => new Request(file, { cache: "reload" })),
        ),
      ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) => name.startsWith("flag-the-world-") && name !== CACHE,
            )
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  event.respondWith(answer(event, url.pathname.includes("/flags/")));
});

async function answer(event, isFlag) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request, { ignoreSearch: true });
  // Flags hardly ever change, so once a week is enough to look for a new one
  const age = Date.now() - new Date(saved?.headers.get("date") ?? 0);
  if (isFlag && age < WEEK) return saved;

  const fresh = fetch(request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      event.waitUntil(cache.put(request.url.split("?")[0], copy));
    }
    return response;
  });
  if (!saved) return fresh;
  event.waitUntil(fresh.catch(() => {}));
  if (isFlag) return saved;

  // The newest version of the game, unless the connection is bad
  const late = new Promise((done) => setTimeout(done, PATIENCE, saved));
  return Promise.race([fresh, late]).then(
    (response) => (response.ok ? response : saved),
    () => saved,
  );
}
