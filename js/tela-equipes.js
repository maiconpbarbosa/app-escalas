// ============================================================
// TELA DE EQUIPES
// Editar as listas do rodízio de cada escala:
// adicionar, corrigir nome, mudar a ordem e remover equipes.
//
// Importante: mudar a lista NÃO refaz as datas já escaladas.
// - Corrigir o nome também corrige as datas daquela equipe.
// - Remover tira só da lista; as datas já escaladas continuam.
// ============================================================

(() => {
  const telaEquipes = document.getElementById("tela-equipes");
  const telaMes = document.getElementById("tela-mes");
  let escalaAtual = null; // id da escala que está sendo editada

  // ---------- Abas (Mês / Equipes) ----------
  document.querySelectorAll(".aba").forEach((aba) =>
    aba.addEventListener("click", () => {
      document.querySelectorAll(".aba").forEach((a) => a.classList.toggle("ativa", a === aba));
      const mostrarEquipes = aba.dataset.tela === "tela-equipes";
      telaEquipes.hidden = !mostrarEquipes;
      telaMes.hidden = mostrarEquipes;
      if (mostrarEquipes) desenhar();
      else mostrarMes(Number(document.getElementById("mes").value)); // atualiza nomes/cores
      window.scrollTo(0, 0);
    })
  );

  // Mostra o resultado de uma alteração (erro em alerta)
  function conferir(resultado) {
    if (!resultado.ok) alert(resultado.erro);
    desenhar();
  }

  // ---------- Desenho da tela ----------
  function desenhar() {
    const escalas = Dados.listarEscalas();
    if (!escalaAtual) escalaAtual = escalas[0].id;
    const info = escalas.find((e) => e.id === escalaAtual);
    const equipes = Dados.equipesDaEscala(escalaAtual);

    // Dica de como digitar, conforme o tipo de escala
    const dica =
      escalaAtual === "auxiliares_sanitarios"
        ? "Digite a dupla separada por barra: 1º nome = Porta, 2º = Sanitário (ex.: INÊS / ISMARITA)."
        : escalaAtual === "porteiros"
          ? "Digite a dupla (ou trio) separada por barra (ex.: NELSON / EMERSON)."
          : "Digite o nome do irmão.";

    telaEquipes.innerHTML = `
      <label class="rotulo-campo" for="escolha-escala">Escala</label>
      <select id="escolha-escala" class="campo-select">
        ${escalas
          .map((e) => `<option value="${e.id}" ${e.id === escalaAtual ? "selected" : ""}>${seguro(e.nome)}</option>`)
          .join("")}
      </select>
      <p class="dica">Quem serve: <b>${seguro(info.quemServe || "")}</b>. A ordem abaixo é a ordem do rodízio.</p>

      <section class="cartao">
        <div class="cartao-topo"><span class="rotulo">Equipes (${equipes.length})</span></div>
        <ul class="lista-equipes">
          ${equipes
            .map(
              (e, i) => `
            <li class="equipe">
              <span class="equipe-nome" style="background:${e.cores.forte}">${seguro(e.equipe)}</span>
              <span class="equipe-datas">${e.datas} ${e.datas === 1 ? "data" : "datas"}</span>
              <span class="equipe-botoes">
                <button class="mini" data-acao="subir" data-i="${i}" aria-label="Subir" ${i === 0 ? "disabled" : ""}>↑</button>
                <button class="mini" data-acao="descer" data-i="${i}" aria-label="Descer" ${i === equipes.length - 1 ? "disabled" : ""}>↓</button>
                <button class="mini" data-acao="renomear" data-i="${i}" aria-label="Corrigir nome">✎</button>
                <button class="mini mini-perigo" data-acao="remover" data-i="${i}" aria-label="Remover">✕</button>
              </span>
            </li>`
            )
            .join("")}
        </ul>
        ${equipes.length ? "" : `<p class="aviso">Nenhuma equipe na lista.</p>`}
        <div class="nova-equipe">
          <label class="rotulo-campo" for="nome-nova">Adicionar equipe</label>
          <p class="dica">${dica}</p>
          <div class="outro">
            <input id="nome-nova" type="text" autocomplete="off" placeholder="Nome">
            <button class="botao" id="adicionar">Adicionar</button>
          </div>
        </div>
      </section>

      <p class="dica">
        Mudar a lista não muda as datas já escaladas. Para trocar quem está em uma data,
        use a aba <b>Mês</b> e toque no nome.
      </p>`;

    // Trocar de escala
    telaEquipes.querySelector("#escolha-escala").addEventListener("change", (ev) => {
      escalaAtual = ev.target.value;
      desenhar();
    });

    // Botões de cada equipe
    telaEquipes.querySelectorAll(".mini").forEach((b) =>
      b.addEventListener("click", () => {
        const equipe = equipes[Number(b.dataset.i)];
        const nome = equipe.equipe;
        if (b.dataset.acao === "subir") return conferir(Dados.moverEquipe(escalaAtual, nome, -1));
        if (b.dataset.acao === "descer") return conferir(Dados.moverEquipe(escalaAtual, nome, +1));
        if (b.dataset.acao === "renomear") {
          const novo = prompt(
            `Corrigir o nome de "${nome}".\n\nAs ${equipe.datas} datas desta equipe também vão mostrar o nome novo.`,
            nome
          );
          if (novo === null) return; // cancelou
          return conferir(Dados.renomearEquipe(escalaAtual, nome, novo));
        }
        if (b.dataset.acao === "remover") {
          const aviso =
            equipe.datas > 0
              ? `\n\nAtenção: "${nome}" está escalado(a) em ${equipe.datas} ${equipe.datas === 1 ? "data" : "datas"}. ` +
                "Essas datas NÃO mudam; troque pela aba Mês se precisar."
              : "";
          if (!confirm(`Remover "${nome}" da lista?${aviso}`)) return;
          return conferir(Dados.removerEquipe(escalaAtual, nome));
        }
      })
    );

    // Adicionar equipe
    const campo = telaEquipes.querySelector("#nome-nova");
    const adicionar = () => {
      const r = Dados.adicionarEquipe(escalaAtual, campo.value);
      if (!r.ok) {
        alert(r.erro);
        return campo.focus();
      }
      desenhar();
    };
    telaEquipes.querySelector("#adicionar").addEventListener("click", adicionar);
    campo.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") adicionar();
    });
  }
})();
