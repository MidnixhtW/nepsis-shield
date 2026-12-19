const CACHE_NAME = "nepsis-shield-pwa-v41";
const NAVIGATION_TIMEOUT_MS = 4000;
// Not versioned with the app: the OCA saints' days kept here survive updates (see the fetch handler).
const OCA_CACHE = "nepsis-saints-oca-v1";
const APP_SHELL = [
  "/",
  "/today",
  "/pray?tab=daily",
  "/pray?tab=sleep",
  "/read?read=daily",
  "/learn?tab=welcome",
  "/learn?tab=path",
  "/learn?tab=challenges",
  "/learn?tab=creed",
  "/field-manual",
  "/settings",
  "/saints",
  "/download",
  "/release-notes",
  "/about",
  "/privacy",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/apple-touch-icon.png",
  "/favicon.ico",
  "/offline.html"
];

// The rest of the build and the rope and tile pictures (about 3 MB once), so screens never opened still open with no signal. A file that fails to
// download is skipped: the fetch handler keeps it the first time it is used with a signal.
async function precacheBuild(cache) {
  try {
    const response = await fetch("/asset-list.json", { cache: "no-cache" });
    if (!response.ok) return;
    const urls = await response.json();
    if (!Array.isArray(urls)) return;
    await Promise.all(
      urls
        .filter((url) => typeof url === "string" && new URL(url, self.location.origin).origin === self.location.origin)
        .map((url) => cache.add(url).catch(() => {})),
    );
  } catch {
    // No list (development, or no signal): the shell above is enough to open the app.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL).then(() => precacheBuild(cache)))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      // Only old copies of the app shell go. Recordings saved for offline live in "nepsis-audio-v1" (src/lib/offlineAudio.ts)
      // and must survive app updates.
      Promise.all(keys.filter((key) => key.startsWith("nepsis-shield-pwa-") && key !== CACHE_NAME).map((key) => caches.delete(key))),
    ).then(() => self.clients.claim()),
  );
});

// The first visit loads its code before this worker takes over, so those files never pass through the fetch handler.
// The page sends their addresses once the worker is ready, and they are kept here so the app still opens offline.
self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "cache-urls" || !Array.isArray(data.urls)) return;
  const urls = data.urls.filter((url) => typeof url === "string" && new URL(url, self.location.origin).origin === self.location.origin);
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.all(urls.map((url) => cache.match(url, { ignoreVary: true }).then((hit) => hit || cache.add(url).catch(() => {})))),
    ),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Live data (prayer groups) must never be cached or served stale.
  if (url.pathname.startsWith("/api/")) return;
  // Recorded prayers stream with range requests, which the cache below does not handle; let the browser fetch them.
  if (url.pathname.startsWith("/audio/")) return;

  // The OCA lives (public/saints/oca, one file per day) are too large to download with the app. A day is kept the
  // first time it is opened, in a cache of its own that app updates leave in place, and is read from there after.
  // With a signal the kept copy is refreshed in the background, so lives added since show the next time.
  if (url.pathname.startsWith("/saints/oca/") && url.pathname.endsWith(".json")) {
    const kept = caches.open(OCA_CACHE).then((cache) => cache.match(request, { ignoreVary: true }).then((cached) => ({ cache, cached })));
    const refresh = kept.then(({ cache }) =>
      fetch(request).then((response) => {
        if (response.ok) return cache.put(request, response.clone()).then(() => response);
        return response;
      }),
    );
    event.waitUntil(refresh.catch(() => undefined));
    event.respondWith(kept.then(({ cached }) => cached || refresh));
    return;
  }

  if (request.mode === "navigate") {
    const saved = async () =>
      (await caches.match(request, { ignoreVary: true })) || (await caches.match("/today")) || caches.match("/offline.html");
    const network = fetch(request).then((response) => {
      // An error page must never replace a good copy that would be served offline.
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    });
    // One bar of signal can hold a request for half a minute. After four seconds, open the saved copy of this page if
    // there is one; the network answer still refreshes the cache when it comes.
    const slow = new Promise((resolve) => setTimeout(resolve, NAVIGATION_TIMEOUT_MS)).then(() =>
      caches.match(request, { ignoreVary: true }),
    );
    event.waitUntil(network.catch(() => undefined));
    event.respondWith(
      Promise.race([network.catch(saved), slow.then((cached) => cached || network.catch(saved))]),
    );
    return;
  }

  event.respondWith(
    // ignoreVary: a script fetched by the page (with an Origin header) must still match the copy stored without one.
    caches.match(request, { ignoreVary: true }).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || network;
    }),
  );
});

// Zero-signal days: refill the next 14 days of the Church calendar in the background (Chrome and Edge, installed app).
// Shares the "nepsis-offline" IndexedDB database with src/lib/offlineDays.ts; keep the two in step.
const OFFLINE_DAYS = 14;
const REFRESH_AFTER_MS = 1000 * 60 * 60 * 24 * 3;

function openOfflineDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("nepsis-offline", 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("days")) db.createObjectStore("days", { keyPath: "key" });
      if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idb(db, store, mode, action) {
  return new Promise((resolve, reject) => {
    const request = action(db.transaction(store, mode).objectStore(store));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function dateKey(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}

async function refillOfflineDays() {
  const db = await openOfflineDb();
  const mode = (await idb(db, "meta", "readonly", (s) => s.get("calendarMode"))) || "gregorian";
  for (let offset = 0; offset < OFFLINE_DAYS; offset += 1) {
    const date = new Date();
    date.setDate(date.getDate() + offset);
    const key = `${mode}:${dateKey(date)}`;
    const existing = await idb(db, "days", "readonly", (s) => s.get(key));
    if (existing && Date.now() - existing.savedAt < REFRESH_AFTER_MS) continue;
    try {
      const url = `https://orthocal.info/api/${mode === "julian" ? "julian" : "gregorian"}/${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}/`;
      const response = await fetch(url, { referrerPolicy: "no-referrer" });
      if (!response.ok) continue;
      const day = await response.json();
      await idb(db, "days", "readwrite", (s) => s.put({ key, mode, date: dateKey(date), savedAt: Date.now(), day }));
    } catch {
      // Try again at the next sync.
    }
  }
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "offline-days") event.waitUntil(refillOfflineDays());
});

// Notifications sent by /api/push-send: prayer reminders and new-version alerts. The payload is
// { title, body, url, tag }; tapping opens (or focuses) the app at that page.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }
  const title = data.title || "Nepsis Shield";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "Watch and pray.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: data.tag || "nepsis",
      data: { url: typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/today" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/today", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (open) return open.navigate(url).then((client) => (client || open).focus());
      return self.clients.openWindow(url);
    }),
  );
});
