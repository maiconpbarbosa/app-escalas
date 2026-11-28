// Servidor local simples para testar o app no navegador do notebook.
// Por que precisa: o navegador não deixa o app ler o arquivo JSON
// se a página for aberta direto com dois cliques (file://).
// Uso: dê dois cliques em "abrir-app.bat" (ou rode: node servidor.js)
// e acesse http://localhost:8080 no navegador.

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORTA = 8080;
const PASTA = __dirname;

// Tipos de arquivo que o app usa
const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

http
  .createServer((req, res) => {
    let caminho = decodeURIComponent(req.url.split("?")[0]);
    if (caminho === "/") caminho = "/index.html";
    const arquivo = path.join(PASTA, caminho);

    // Segurança: não deixa sair da pasta do app
    if (!arquivo.startsWith(PASTA)) {
      res.writeHead(403);
      return res.end("Proibido");
    }

    fs.readFile(arquivo, (erro, conteudo) => {
      if (erro) {
        res.writeHead(404);
        return res.end("Arquivo não encontrado");
      }
      const tipo = TIPOS[path.extname(arquivo).toLowerCase()] || "application/octet-stream";
      res.writeHead(200, { "Content-Type": tipo, "Cache-Control": "no-cache" });
      res.end(conteudo);
    });
  })
  .listen(PORTA, () => {
    console.log("App rodando em http://localhost:" + PORTA);
    console.log("Para parar, feche esta janela.");
  });
