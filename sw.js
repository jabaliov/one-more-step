// Keeps the site working without internet. Raise V together with every ?v= in index.html.
const V = 8, SHELL = "one-more-step-v" + V, SOUNDS = "one-more-step-audio", FONTS = "one-more-step-fonts";
const FILES = ["./", "videos.js", "manifest.webmanifest", "icon.svg", ...["style.css", "grammar.js", "passages.js", "listening.js", "learn.js", "arabic.js", "engine.js", "app.js"].map(f => f + "?v=" + V)];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("one-more-step-v") && n !== SHELL).map(n => caches.delete(n)))).then(() => clients.claim())));

// Safari asks for sound in pieces, so a saved file has to be cut to the piece it wants
async function sound(req) {
  const hit = await (await caches.open(SOUNDS)).match(req.url); if (!hit) return fetch(req);
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") || ""); if (!m || !(m[1] || m[2])) return hit;
  const b = await hit.arrayBuffer(), n = b.byteLength, from = m[1] ? +m[1] : Math.max(0, n - m[2]), to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + n } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": `bytes ${from}-${to}/${n}`, "Content-Length": String(to - from + 1) } });
}
async function first(req, name) {
  const c = await caches.open(name), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r;
}
// The page itself comes from the network when there is one, so updates arrive at once
async function page(req) {
  try { return await Promise.race([fetch(req), new Promise((_, no) => setTimeout(no, 4000))]); }
  catch (e) { return await (await caches.open(SHELL)).match("./") || fetch(req); }
}
// The list of videos is always asked for again, so a changed link shows without a new version
async function links(req) {
  const c = await caches.open(SHELL);
  try { const r = await Promise.race([fetch(req.url, { cache: "no-cache" }), new Promise((_, no) => setTimeout(no, 3000))]); if (r.ok) { c.put(req.url, r.clone()); return r; } } catch (e) { }
  return await c.match(req.url) || fetch(req);
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET") return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return e.respondWith(first(e.request, FONTS));
  if (u.origin !== location.origin) return;
  if (u.pathname.endsWith(".mp3")) return e.respondWith(sound(e.request));
  if (u.pathname.endsWith("/videos.js")) return e.respondWith(links(e.request));
  if (e.request.mode === "navigate") return e.respondWith(page(e.request));
  if (u.search === "?v=" + V || /\.(svg|webmanifest)$/.test(u.pathname)) e.respondWith(first(e.request, SHELL));
});
