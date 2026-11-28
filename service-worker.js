// ============================================================
// SERVICE WORKER
// Guarda uma cópia dos arquivos do app no aparelho, para ele
// abrir mesmo sem internet.
//
// Estratégia "internet primeiro": se tiver internet, sempre pega
// a versão mais nova (e atualiza a cópia); se não tiver, usa a cópia.
// Assim, as mudanças no app aparecem sem precisar limpar nada.
//
// Ao adicionar um arquivo novo ao app, inclua-o em ARQUIVOS e
// aumente a VERSAO.
// ============================================================

const VERSAO = "escalas-v2";

const ARQUIVOS = [
  "./",
  "index.html",
  "css/estilo.css",
  "js/dados.js",
  "js/tela-mes.js",
  "js/backup.js",
  "js/tela-equipes.js",
  "dados/escalas-2027.json",
  "manifest.webmanifest",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/apple-touch-icon.png",
];

// Instalação: guarda todos os arquivos
self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(VERSAO).then((cache) => cache.addAll(ARQUIVOS)).then(() => self.skipWaiting())
  );
});

// Ativação: apaga cópias de versões antigas
self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

// Cada pedido de arquivo: tenta a internet; se falhar, usa a cópia
self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  // Só cuida dos arquivos do próprio app (o WhatsApp, por exemplo, fica de fora)
  if (pedido.method !== "GET" || new URL(pedido.url).origin !== self.location.origin) return;

  evento.respondWith(
    fetch(pedido)
      .then((resposta) => {
        if (resposta.ok) {
          const copia = resposta.clone();
          caches.open(VERSAO).then((cache) => cache.put(pedido, copia));
        }
        return resposta;
      })
      .catch(() =>
        caches.match(pedido, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))
      )
  );
});
