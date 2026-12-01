/* Service worker do Seletor de Híbridos: guarda o aplicativo no aparelho para abrir sem internet.
   A versão abaixo muda a cada nova compilação; ao mudar, o aparelho baixa tudo de novo e apaga a cópia antiga. */
const VERSAO = '44c5a4cd6f';
const CACHE = 'seletor-hibridos-' + VERSAO, FONTES = 'seletor-fontes';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('seletor-hibridos-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url; try { url = new URL(req.url); } catch (x) { return; }
  if (url.origin === self.location.origin) {                                   // o aplicativo: primeiro o que está guardado; se faltar, a rede
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
      return res;
    }).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {   // fontes: usa a cópia e atualiza em segundo plano
    e.respondWith(caches.open(FONTES).then(c => c.match(req).then(hit => {
      const rede = fetch(req).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => hit || Response.error());
      return hit || rede;
    })));
  }
});
