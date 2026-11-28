// ============================================================
// TELA DO MÊS
// Mostra a data do ensaio, quem está escalado em cada função
// e os domingos da Reunião de Jovens.
// ============================================================

const seletor = document.getElementById("mes");
const conteudo = document.getElementById("conteudo");
const janela = document.getElementById("janela-troca");
let itensDaTela = []; // nomes mostrados na tela (para saber qual foi tocado)
const DIAS_SEMANA = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// "2027-01-09" -> "09/01/2027"
function formatarData(iso) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

// "2027-01-09" -> "Sábado"
function diaDaSemana(iso) {
  const [a, m, d] = iso.split("-").map(Number);
  return DIAS_SEMANA[new Date(a, m - 1, d).getDay()];
}

// Evita que nomes com caracteres especiais quebrem o HTML
function seguro(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

// Copia o texto para a área de transferência.
// Usa o jeito moderno; se o navegador não deixar, usa o jeito antigo.
async function copiarTexto(texto) {
  try {
    // Alguns navegadores ficam "pensando" sem responder: desiste após 1,5 s
    await Promise.race([
      navigator.clipboard.writeText(texto),
      new Promise((_, falhou) => setTimeout(() => falhou(new Error("tempo esgotado")), 1500)),
    ]);
    return true;
  } catch (e) {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    area.remove();
    return ok;
  }
}

// Uma linha da lista: título à esquerda e o nome (botão) à direita.
// Tocar no nome abre a janela de troca.
function linha(titulo, item) {
  const i = itensDaTela.push(item) - 1;
  const trocado = item.oficial !== undefined
    ? `<span class="trocado">trocado</span>`
    : "";
  return `
    <li class="funcao">
      <span class="funcao-titulo">${seguro(titulo)}${trocado}</span>
      <button class="funcao-nome" data-i="${i}" style="background:${item.cores.forte}"
              aria-label="Trocar ${seguro(titulo)}">${seguro(item.nome)}</button>
    </li>`;
}

// Abre a janela para trocar quem está escalado
function abrirTroca(item) {
  const ehParte = item.parte !== undefined; // Auxiliar da Porta ou Sanitário

  const opcoes = item.opcoes
    .map((op) => {
      const atual = op === item.equipe ? " atual" : "";
      return `<button type="button" class="opcao${atual}" data-op="${seguro(op)}">${seguro(op)}</button>`;
    })
    .join("");

  const rotuloOutro = !ehParte
    ? "Ou digitar outro nome:"
    : item.titulo === "Sanitário"
      ? "Ou trocar só o Sanitário:"
      : "Ou trocar só a Auxiliar da Porta:";

  janela.innerHTML = `
    <form method="dialog" class="janela">
      <h2>Trocar ${seguro(item.titulo)}</h2>
      <p class="janela-data">${formatarData(item.data)} – ${diaDaSemana(item.data)}</p>
      <p class="janela-atual">Agora: <b>${seguro(item.nome)}</b></p>
      ${item.oficial !== undefined
        ? `<p class="janela-oficial">Oficial: ${seguro(item.oficial)}
             <button type="button" class="link" id="desfazer">Voltar ao oficial</button></p>`
        : ""}

      <p class="janela-rotulo">${ehParte ? "Trocar a dupla inteira por:" : "Escolher da lista:"}</p>
      <div class="opcoes">${opcoes}</div>

      <label class="janela-rotulo" for="outro-nome">${rotuloOutro}</label>
      <div class="outro">
        <input id="outro-nome" type="text" autocomplete="off" placeholder="Nome">
        <button type="button" class="botao" id="salvar-outro">Salvar</button>
      </div>

      <button value="cancelar" class="botao botao-cinza">Cancelar</button>
    </form>`;

  // Salva a troca e redesenha o mês
  const concluir = (nome, parte) => {
    if (!Dados.trocarEscalado(item.idEscala, item.data, nome, parte)) {
      alert("Não foi possível salvar a troca.");
      return;
    }
    janela.close();
    mostrarMes(Number(seletor.value));
  };

  janela.querySelectorAll(".opcao").forEach((b) =>
    b.addEventListener("click", () => concluir(b.dataset.op)) // troca a equipe inteira
  );
  const campo = janela.querySelector("#outro-nome");
  const salvarOutro = () => {
    if (!campo.value.trim()) return campo.focus();
    concluir(campo.value, item.parte); // em Porta/Sanitário, troca só aquele nome
  };
  janela.querySelector("#salvar-outro").addEventListener("click", salvarOutro);
  campo.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { ev.preventDefault(); salvarOutro(); }
  });
  const desfazer = janela.querySelector("#desfazer");
  if (desfazer)
    desfazer.addEventListener("click", () => {
      Dados.desfazerTroca(item.idEscala, item.data);
      janela.close();
      mostrarMes(Number(seletor.value));
    });

  janela.showModal();
}

// Abre a janela para editar o texto (modelo) da mensagem do WhatsApp.
// Usa a mesma janela (dialog) da troca de escalados.
function abrirEdicaoTexto() {
  janela.innerHTML = `
    <form method="dialog" class="janela">
      <h2>Editar texto da mensagem</h2>
      <p class="janela-data">
        As palavras entre chaves são trocadas pelos dados do mês.
        Toque em uma delas para colocar onde está o cursor.
        No WhatsApp, *texto* sai em negrito.
      </p>
      <div class="marcadores">
        ${Dados.MARCADORES.map(
          (m) => `<button type="button" class="marcador" data-m="${seguro(m.marcador)}"
                   title="${seguro(m.explicacao)}">${seguro(m.marcador)}</button>`
        ).join("")}
      </div>
      <textarea id="campo-texto" class="campo-texto" rows="14" spellcheck="false"></textarea>
      <div class="botoes-janela">
        <button type="button" class="botao" id="salvar-texto">Salvar</button>
        <button type="button" class="botao botao-cinza-fixo" id="padrao-texto"
          ${Dados.modeloEhPadrao() ? "disabled" : ""}>Voltar ao padrão</button>
      </div>
      <button value="cancelar" class="botao botao-cinza">Cancelar</button>
    </form>`;

  const campo = janela.querySelector("#campo-texto");
  campo.value = Dados.modeloMensagem();

  // Botões dos marcadores: inserem o marcador na posição do cursor
  janela.querySelectorAll(".marcador").forEach((b) =>
    b.addEventListener("click", () => {
      const ini = campo.selectionStart, fim = campo.selectionEnd;
      campo.value = campo.value.slice(0, ini) + b.dataset.m + campo.value.slice(fim);
      campo.focus();
      campo.selectionStart = campo.selectionEnd = ini + b.dataset.m.length;
    })
  );

  janela.querySelector("#salvar-texto").addEventListener("click", () => {
    if (!campo.value.trim()) {
      alert("O texto está vazio. Para usar o texto original, toque em \"Voltar ao padrão\".");
      return;
    }
    // Avisa se algum nome escalado ficou de fora da mensagem
    const faltando = Dados.MARCADORES.map((m) => m.marcador).filter((m) => !campo.value.includes(m));
    if (faltando.length && !confirm(`O texto não tem: ${faltando.join(", ")}.\n\nSalvar mesmo assim?`)) return;

    const r = Dados.salvarModeloMensagem(campo.value);
    if (!r.ok) return alert(r.erro);
    janela.close();
    mostrarMes(Number(seletor.value));
  });

  janela.querySelector("#padrao-texto").addEventListener("click", () => {
    if (!confirm("Voltar ao texto padrão da mensagem? O texto editado será apagado.")) return;
    Dados.voltarModeloPadrao();
    janela.close();
    mostrarMes(Number(seletor.value));
  });

  janela.showModal();
}

// Desenha o mês escolhido
function mostrarMes(mes) {
  const r = Dados.resumoDoMes(mes);
  seletor.value = String(mes);
  itensDaTela = [];

  const cartaoEnsaio = r.dataEnsaio
    ? `
      <section class="cartao">
        <div class="cartao-topo">
          <span class="rotulo">Ensaio</span>
          <span class="data-grande">${formatarData(r.dataEnsaio)}</span>
          <span class="dia">${diaDaSemana(r.dataEnsaio)}</span>
        </div>
        <ul class="funcoes">
          ${r.funcoes.filter((f) => f.data).map((f) => linha(f.titulo, f)).join("")}
        </ul>
      </section>`
    : `<p class="aviso">Não há ensaio cadastrado neste mês.</p>`;

  const cartaoJovens = `
    <section class="cartao">
      <div class="cartao-topo">
        <span class="rotulo">Reunião de Jovens</span>
        <span class="dia">Operador de Som – domingos</span>
      </div>
      ${
        r.domingos.length
          ? `<ul class="funcoes">
              ${r.domingos.map((d) => linha(formatarData(d.data), d)).join("")}
            </ul>`
          : `<p class="aviso">Nenhum domingo cadastrado.</p>`
      }
    </section>`;

  // Cartão da mensagem do WhatsApp (só existe se houver ensaio no mês)
  const mensagem = Dados.mensagemDoMes(mes);
  const cartaoMensagem = mensagem
    ? `
      <section class="cartao">
        <div class="cartao-topo">
          <span class="rotulo">Mensagem para o WhatsApp</span>
          <button id="editar-texto" class="botao-topo">✎ Editar texto</button>
        </div>
        <pre class="mensagem" id="texto-mensagem">${seguro(mensagem)}</pre>
        <div class="botoes">
          <button id="botao-copiar" class="botao">Copiar</button>
          <a id="botao-whatsapp" class="botao botao-whatsapp"
             href="https://wa.me/?text=${encodeURIComponent(mensagem)}"
             target="_blank" rel="noopener">Enviar no WhatsApp</a>
        </div>
      </section>`
    : "";

  // Aviso de que há trocas salvas + botão para voltar aos dados oficiais
  const cartaoOficiais = Dados.temAlteracoes()
    ? `
      <div class="aviso-trocas">
        <p>Há alterações feitas no app, salvas neste aparelho.</p>
        <button id="voltar-oficiais" class="botao botao-cinza">Voltar aos dados oficiais</button>
      </div>`
    : "";

  conteudo.innerHTML = cartaoEnsaio + cartaoMensagem + cartaoJovens + cartaoOficiais;

  // Tocar em um nome abre a janela de troca
  conteudo.querySelectorAll(".funcao-nome").forEach((b) =>
    b.addEventListener("click", () => abrirTroca(itensDaTela[Number(b.dataset.i)]))
  );

  const botaoOficiais = document.getElementById("voltar-oficiais");
  if (botaoOficiais)
    botaoOficiais.addEventListener("click", async () => {
      const ok = confirm(
        "Apagar TODAS as alterações feitas no app (trocas, equipes e texto da mensagem) e voltar às escalas oficiais?\n\nIsso não pode ser desfeito."
      );
      if (!ok) return;
      await Dados.voltarAosOficiais();
      mostrarMes(Number(seletor.value));
    });

  if (mensagem) {
    const botao = document.getElementById("botao-copiar");
    botao.addEventListener("click", async () => {
      const ok = await copiarTexto(mensagem);
      botao.textContent = ok ? "Copiado ✓" : "Não foi possível copiar";
      setTimeout(() => (botao.textContent = "Copiar"), 2000);
    });
    document.getElementById("editar-texto").addEventListener("click", abrirEdicaoTexto);
  }
  try { localStorage.setItem("ultimoMes", String(mes)); } catch (e) {} // lembra o último mês visto
}

// Mês inicial: o mês de hoje (se for do ano da escala),
// senão o último mês visto, senão janeiro.
function mesInicial() {
  const hoje = new Date();
  if (hoje.getFullYear() === Dados.ano()) return hoje.getMonth() + 1;
  let ultimo = 0;
  try { ultimo = Number(localStorage.getItem("ultimoMes")); } catch (e) {}
  return ultimo >= 1 && ultimo <= 12 ? ultimo : 1;
}

async function iniciar() {
  try {
    await Dados.carregar();
  } catch (e) {
    conteudo.innerHTML = `<p class="aviso erro">Erro ao carregar as escalas.<br>
      Abra o app pelo arquivo <b>abrir-app.bat</b>.</p>`;
    return;
  }

  // Preenche a lista de meses
  seletor.innerHTML = Dados.NOMES_MESES.map(
    (nome, i) => `<option value="${i + 1}">${nome} ${Dados.ano()}</option>`
  ).join("");

  seletor.addEventListener("change", () => mostrarMes(Number(seletor.value)));
  document.getElementById("mes-anterior").addEventListener("click", () => {
    const m = Number(seletor.value);
    if (m > 1) mostrarMes(m - 1);
  });
  document.getElementById("mes-seguinte").addEventListener("click", () => {
    const m = Number(seletor.value);
    if (m < 12) mostrarMes(m + 1);
  });

  mostrarMes(mesInicial());
}

iniciar();
