// The build supplies shell and version. Let the previous worker serve open
// tabs until they close and a complete replacement is available.
const prefix = "skyline-shell-";
const cacheName = prefix + version;

self.addEventListener("install", event => {
  const requests = shell.assets.map(path => new Request(path, {
    redirect: "error",
    cache: path.startsWith("/assets/") ? "default" : "no-cache",
  }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)),
  )));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search) return;

  if (request.mode === "navigate" && url.pathname === "/") {
    // Keep redirects, sign-in pages and HTTP errors intact. Only a network
    // failure needs the public HTML embedded at build time.
    event.respondWith(fetch(request).catch(() => new Response(shell.html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    })));
  } else if (shell.assets.includes(url.pathname)) {
    const cached = () => caches.match(url.pathname, { cacheName });
    // Only fingerprinted assets are safe to reuse across online releases.
    event.respondWith(url.pathname.startsWith("/assets/")
      ? cached().then(hit => hit || fetch(request))
      : fetch(request).catch(cached));
  }
});
