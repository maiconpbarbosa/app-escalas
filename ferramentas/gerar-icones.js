// Gera os ícones do app (PNG) sem instalar nada.
// Desenho: fundo escuro (#1E2A3A) com um "cartão" branco de escala
// e faixas nas cores das equipes (azul, verde, laranja, lilás).
// Uso: node ferramentas/gerar-icones.js

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const PASTA = path.join(__dirname, "..", "icones");

// Converte "#RRGGBB" em [r, g, b]
const cor = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const ESCURO = cor("#1E2A3A");
const BRANCO = cor("#FFFFFF");
const FAIXAS = ["#5B9BE6", "#6CC24A", "#F59A45", "#A97FD8"].map(cor);

// Está dentro de um retângulo de cantos arredondados?
function dentroArredondado(x, y, x0, y0, x1, y1, raio) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = Math.min(Math.max(x, x0 + raio), x1 - raio);
  const cy = Math.min(Math.max(y, y0 + raio), y1 - raio);
  return (x - cx) ** 2 + (y - cy) ** 2 <= raio ** 2;
}

// Cor de cada ponto do ícone (coordenadas de 0 a 1)
function pixel(u, v) {
  // Tudo fica dentro dos 70% centrais (área segura no Android)
  if (dentroArredondado(u, v, 0.2, 0.2, 0.8, 0.8, 0.06)) {
    // "Título" do cartão: barra escura curta, como o cabeçalho das escalas
    if (v >= 0.26 && v <= 0.31 && u >= 0.27 && u <= 0.58) return ESCURO;
    // Quatro faixas coloridas com espaço branco entre elas
    const inicio = 0.37, altura = 0.085, passo = 0.105;
    for (let i = 0; i < 4; i++) {
      const y0 = inicio + i * passo;
      if (v >= y0 && v <= y0 + altura && u >= 0.27 && u <= 0.73) return FAIXAS[i];
    }
    return BRANCO;
  }
  return ESCURO;
}

// Monta o PNG (formato padrão, 8 bits RGB)
function gerarPng(tamanho) {
  const AMOSTRAS = 3; // suaviza as bordas
  const linhas = [];
  for (let y = 0; y < tamanho; y++) {
    const linha = Buffer.alloc(1 + tamanho * 3); // 1º byte = filtro 0
    for (let x = 0; x < tamanho; x++) {
      let soma = [0, 0, 0];
      for (let sy = 0; sy < AMOSTRAS; sy++)
        for (let sx = 0; sx < AMOSTRAS; sx++) {
          const c = pixel((x + (sx + 0.5) / AMOSTRAS) / tamanho, (y + (sy + 0.5) / AMOSTRAS) / tamanho);
          soma = soma.map((s, i) => s + c[i]);
        }
      const n = AMOSTRAS * AMOSTRAS;
      linha[1 + x * 3] = Math.round(soma[0] / n);
      linha[2 + x * 3] = Math.round(soma[1] / n);
      linha[3 + x * 3] = Math.round(soma[2] / n);
    }
    linhas.push(linha);
  }

  const crcTabela = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const b of buf) c = crcTabela[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const bloco = (tipo, dados) => {
    const tam = Buffer.alloc(4);
    tam.writeUInt32BE(dados.length);
    const corpo = Buffer.concat([Buffer.from(tipo), dados]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(corpo));
    return Buffer.concat([tam, corpo, c]);
  };

  const cabecalho = Buffer.alloc(13);
  cabecalho.writeUInt32BE(tamanho, 0);
  cabecalho.writeUInt32BE(tamanho, 4);
  cabecalho[8] = 8; // bits
  cabecalho[9] = 2; // RGB

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    bloco("IHDR", cabecalho),
    bloco("IDAT", zlib.deflateSync(Buffer.concat(linhas))),
    bloco("IEND", Buffer.alloc(0)),
  ]);
}

fs.mkdirSync(PASTA, { recursive: true });
for (const [nome, tamanho] of [["icone-192.png", 192], ["icone-512.png", 512], ["apple-touch-icon.png", 180]]) {
  fs.writeFileSync(path.join(PASTA, nome), gerarPng(tamanho));
  console.log("Criado: icones/" + nome);
}
