// Service worker do FarmaBusca: permite instalar o site como app e abrir sem internet.
const VERSAO = "farmabusca-v1";
const ARQUIVOS = [
  "./",
  "index.html",
  "css/styles.css",
  "js/script.js",
  "js/pwa.js",
  "manifest.webmanifest",
  "img/logo-farmabusca.png",
  "img/logo-icone.png",
  "img/icons/icon-192.png",
  "img/icons/icon-512.png",
  "img/icons/maskable-192.png",
  "img/icons/maskable-512.png",
  "img/icons/apple-touch-icon.png",
  "img/icons/favicon-32.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;

  // Páginas: tenta a rede primeiro para pegar a versão nova; sem internet, usa o cache.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then(r => { const copia = r.clone(); caches.open(VERSAO).then(c => c.put("index.html", copia)); return r; })
        .catch(() => caches.match("index.html"))
    );
    return;
  }

  // Demais arquivos (CSS, JS, imagens, fontes): responde do cache e atualiza em segundo plano.
  e.respondWith(
    caches.match(req).then(emCache => {
      const daRede = fetch(req).then(r => {
        if (r && (r.ok || r.type === "opaque")) {
          const copia = r.clone();
          caches.open(VERSAO).then(c => c.put(req, copia));
        }
        return r;
      }).catch(() => emCache);
      return emCache || daRede;
    })
  );
});
