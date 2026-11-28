// ============================================================
// CAMADA DE DADOS
// Toda leitura de escalas passa por aqui. A tela nunca lê o JSON
// diretamente. Assim, na Fase 2, basta trocar este arquivo para
// buscar os dados na nuvem, sem mexer na tela.
// ============================================================

const Dados = (() => {
  let base = null; // dados em uso (oficiais ou com as trocas feitas no app)

  // Nome usado para guardar os dados alterados no próprio aparelho
  const CHAVE_SALVOS = "escalas-dados";

  // Funções que aparecem na tela do ensaio, na ordem da mensagem do WhatsApp.
  // "parte": para a escala de duplas Porta/Sanitário (0 = 1º nome, 1 = 2º nome).
  const FUNCOES_ENSAIO = [
    { titulo: "Porteiros", escala: "porteiros" },
    { titulo: "Estacionamento", escala: "estacionamento" },
    { titulo: "Operador do Som", escala: "som_ensaio" },
    { titulo: "Auxiliar da Porta", escala: "auxiliares_sanitarios", parte: 0 },
    { titulo: "Sanitário", escala: "auxiliares_sanitarios", parte: 1 },
  ];

  const NOMES_MESES = [
    "JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO",
    "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO",
  ];

  // Lê o JSON oficial (dados/escalas-2027.json)
  async function lerOficiais() {
    const resposta = await fetch("dados/escalas-2027.json", { cache: "no-cache" });
    if (!resposta.ok) throw new Error("Não foi possível ler dados/escalas-2027.json");
    return resposta.json();
  }

  // Carrega os dados: se houver trocas salvas no aparelho, usa elas;
  // senão, usa os dados oficiais.
  async function carregar() {
    try {
      const salvos = localStorage.getItem(CHAVE_SALVOS);
      if (salvos) {
        base = JSON.parse(salvos);
        return base;
      }
    } catch (e) {
      // dados salvos com problema: ignora e usa os oficiais
    }
    base = await lerOficiais();
    return base;
  }

  // Guarda os dados atuais no aparelho
  function salvar() {
    try {
      localStorage.setItem(CHAVE_SALVOS, JSON.stringify(base));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Existe alguma troca feita no app?
  function temAlteracoes() {
    try {
      return !!localStorage.getItem(CHAVE_SALVOS);
    } catch (e) {
      return false;
    }
  }

  // Apaga as trocas do aparelho e volta aos dados oficiais
  async function voltarAosOficiais() {
    try {
      localStorage.removeItem(CHAVE_SALVOS);
    } catch (e) {}
    base = await lerOficiais();
  }

  // Troca quem está escalado em uma data.
  // idEscala: ex. "porteiros"; data: "2027-02-13"; novoNome: ex. "NELSON / EMERSON"
  // parte (opcional): só para Porta/Sanitário. 0 troca só o 1º nome, 1 troca só o 2º.
  function trocarEscalado(idEscala, data, novoNome, parte) {
    const item = escala(idEscala).datas.find((d) => d.data === data);
    if (!item) return false;
    novoNome = novoNome.trim().toUpperCase();
    if (!novoNome) return false;

    let novaEquipe = novoNome;
    if (parte !== undefined) {
      const nomes = item.equipe.split("/").map((n) => n.trim());
      nomes[parte] = novoNome;
      novaEquipe = nomes.join(" / ");
    }

    // Guarda quem era o oficial, para mostrar "trocado" e poder desfazer
    if (item.equipe_oficial === undefined) item.equipe_oficial = item.equipe;
    item.equipe = novaEquipe;
    if (item.equipe === item.equipe_oficial) delete item.equipe_oficial; // voltou ao original
    return salvar();
  }

  // Desfaz a troca de uma data (volta ao nome oficial)
  function desfazerTroca(idEscala, data) {
    const item = escala(idEscala).datas.find((d) => d.data === data);
    if (!item || item.equipe_oficial === undefined) return false;
    item.equipe = item.equipe_oficial;
    delete item.equipe_oficial;
    return salvar();
  }

  function ano() {
    return base.ano;
  }

  function escala(id) {
    return base.escalas.find((e) => e.id === id);
  }

  // Cores da equipe (cor_nome = forte, cor_data = clara). Padrão: cinza.
  function coresDaEquipe(escalaObj, equipe) {
    const c = (escalaObj.cor_por_equipe || []).find((x) => x.equipe === equipe);
    return c
      ? { forte: "#" + c.cor_nome, clara: "#" + c.cor_data }
      : { forte: "#D0D5DD", clara: "#EEF0F3" };
  }

  // "2027-01-09" -> mês 1 (janeiro)
  function mesDaData(dataIso) {
    return Number(dataIso.slice(5, 7));
  }

  // Monta tudo o que a tela do mês precisa mostrar.
  // mes: 1 a 12
  function resumoDoMes(mes) {
    // --- Ensaio ---
    const funcoes = FUNCOES_ENSAIO.map((f) => {
      const esc = escala(f.escala);
      const item = esc.datas.find((d) => mesDaData(d.data) === mes);
      if (!item) return { titulo: f.titulo, nome: "—", cores: coresDaEquipe(esc, null) };

      let nome = item.equipe;
      let oficial = item.equipe_oficial; // só existe se foi trocado
      if (f.parte !== undefined) {
        // "INÊS / ISMARITA" -> parte 0 = INÊS, parte 1 = ISMARITA
        const pedaco = (texto) => (texto.split("/")[f.parte] || "").trim();
        nome = pedaco(item.equipe) || "—";
        // Só conta como "trocado" se ESTE nome mudou (não o da outra irmã)
        if (oficial !== undefined && pedaco(oficial) === nome) oficial = undefined;
      }
      return {
        titulo: f.titulo,
        nome,
        equipe: item.equipe,
        data: item.data,
        cores: coresDaEquipe(esc, item.equipe),
        // informações para a tela de troca
        idEscala: f.escala,
        parte: f.parte,
        opcoes: esc.rodizio_ordem || [],
        oficial,
      };
    });

    // Data do ensaio: a mesma em todas as escalas do ensaio
    const dataEnsaio = (funcoes.find((f) => f.data) || {}).data || null;

    // --- Reunião de Jovens (domingos do mês) ---
    const escJovens = escala("som_reuniao_jovens");
    const domingos = escJovens.datas
      .filter((d) => mesDaData(d.data) === mes)
      .map((d) => ({
        data: d.data,
        nome: d.equipe,
        cores: coresDaEquipe(escJovens, d.equipe),
        titulo: "Som – Reunião de Jovens",
        idEscala: "som_reuniao_jovens",
        opcoes: escJovens.rodizio_ordem || [],
        oficial: d.equipe_oficial,
      }));

    return { mes, nomeMes: NOMES_MESES[mes - 1], dataEnsaio, funcoes, domingos };
  }

  // ----------------------------------------------------------
  // MENSAGEM DO WHATSAPP (somente ensaio)
  // Modelo igual ao docs/MENSAGEM-WHATSAPP.md.
  // As palavras entre chaves {ASSIM} são trocadas pelos dados do mês.
  // No WhatsApp: *texto* = negrito e `texto` = letra monoespaçada.
  // Este é o texto PADRÃO. Se o Maicon editar o texto pelo app,
  // a versão dele fica salva em base.modelo_mensagem (e vai no backup).
  // ----------------------------------------------------------
  const MODELO_MENSAGEM = [
    "A PAZ DE DEUS",
    "",
    "*IRMÃOS E IRMÃS ESCALADOS PARA O ENSAIO DO MÊS DE `{MES} {DATA}`*",
    "",
    "Portanto, meus amados irmãos, sede firmes e constantes, sempre abundantes na obra do Senhor, sabendo que o vosso trabalho não é vão no Senhor.",
    "(1 Coríntios 15:58)",
    "",
    "`PORTEIROS:` *{PORTEIROS}*",
    "",
    "`ESTACIONAMENTO:` *{ESTACIONAMENTO}*",
    "",
    "`OPERADOR DO SOM:` *{SOM}*",
    "",
    "`AUXILIAR DA PORTA:` *{AUXILIAR DA PORTA}*",
    "",
    "`SANITÁRIO:` *{SANITÁRIO}*",
    "",
    "CASO ALGUÉM QUE ESTEJA ESCALADO PARA CUIDAR NÃO PUDER COMPARECER, POR GENTILEZA AVISAR UM OUTRO IRMÃO OU IRMÃ PARA ATENDER.",
    "",
    "QUE DEUS ABENÇOE A TODOS PELA DISPOSIÇÃO E ZELO PELA OBRA 🙏",
  ].join("\n");

  // Monta a mensagem pronta do mês. Retorna null se não houver ensaio.
  function mensagemDoMes(mes) {
    const r = resumoDoMes(mes);
    if (!r.dataEnsaio) return null;

    // Nome de quem está em cada função, pelo título usado em FUNCOES_ENSAIO
    const nome = (titulo) => (r.funcoes.find((f) => f.titulo === titulo) || {}).nome || "—";
    const [a, m, d] = r.dataEnsaio.split("-");

    const valores = {
      "{MES}": r.nomeMes,
      "{DATA}": `${d}/${m}/${a}`,
      "{PORTEIROS}": nome("Porteiros"),
      "{ESTACIONAMENTO}": nome("Estacionamento"),
      "{SOM}": nome("Operador do Som"),
      "{AUXILIAR DA PORTA}": nome("Auxiliar da Porta"),
      "{SANITÁRIO}": nome("Sanitário"),
    };

    let texto = modeloMensagem();
    for (const [chave, valor] of Object.entries(valores)) {
      texto = texto.split(chave).join(valor);
    }
    return texto;
  }

  // Marcadores que podem ser usados no texto da mensagem
  const MARCADORES = [
    { marcador: "{MES}", explicacao: "nome do mês (ex.: JANEIRO)" },
    { marcador: "{DATA}", explicacao: "data do ensaio (ex.: 09/01/2027)" },
    { marcador: "{PORTEIROS}", explicacao: "dupla de porteiros" },
    { marcador: "{ESTACIONAMENTO}", explicacao: "irmão do estacionamento" },
    { marcador: "{SOM}", explicacao: "operador do som" },
    { marcador: "{AUXILIAR DA PORTA}", explicacao: "irmã da porta" },
    { marcador: "{SANITÁRIO}", explicacao: "irmã do sanitário" },
  ];

  // Texto em uso: o editado pelo Maicon ou, se não houver, o padrão
  function modeloMensagem() {
    return (base && base.modelo_mensagem) || MODELO_MENSAGEM;
  }

  function modeloEhPadrao() {
    return !(base && base.modelo_mensagem);
  }

  // Salva o texto editado. Texto vazio = volta ao padrão.
  function salvarModeloMensagem(texto) {
    texto = (texto || "").replace(/\r\n/g, "\n").trim();
    if (!texto || texto === MODELO_MENSAGEM) delete base.modelo_mensagem;
    else base.modelo_mensagem = texto;
    return salvar() ? { ok: true } : { ok: false, erro: "Não foi possível salvar." };
  }

  function voltarModeloPadrao() {
    return salvarModeloMensagem("");
  }

  // ----------------------------------------------------------
  // EQUIPES (listas do rodízio de cada escala)
  // ----------------------------------------------------------

  // Cores das equipes, na ordem das escalas impressas:
  // azul, verde, laranja, marrom, lilás, amarelo, rosa, verde-água
  const PALETA = [
    ["5B9BE6", "A9CCF5"], ["6CC24A", "B5E3A1"], ["F59A45", "FAC89A"], ["B98A5C", "DDC2A4"],
    ["A97FD8", "D5C0F0"], ["E8C547", "F5E4A0"], ["E87DA8", "F6C6DA"], ["3FB8AF", "A8E0DB"],
  ];

  // Lista das escalas, para escolher qual editar
  function listarEscalas() {
    return base.escalas.map((e) => ({
      id: e.id,
      nome: e.nome,
      quemServe: e.quem_serve,
      formato: e.formato_equipe || "",
    }));
  }

  // Equipes de uma escala, na ordem do rodízio, com cor e quantas datas usam cada uma
  function equipesDaEscala(idEscala) {
    const esc = escala(idEscala);
    return (esc.rodizio_ordem || []).map((equipe) => ({
      equipe,
      cores: coresDaEquipe(esc, equipe),
      datas: esc.datas.filter((d) => d.equipe === equipe).length,
    }));
  }

  // Deixa o nome no padrão: maiúsculas, sem espaços sobrando e " / " entre os nomes
  function normalizarNome(nome) {
    return nome
      .toUpperCase()
      .split("/")
      .map((n) => n.trim().replace(/\s+/g, " "))
      .filter((n) => n)
      .join(" / ");
  }

  // Adiciona uma equipe no fim do rodízio, com a próxima cor livre.
  // Devolve { ok: true } ou { ok: false, erro: "motivo" }.
  function adicionarEquipe(idEscala, nome) {
    const esc = escala(idEscala);
    nome = normalizarNome(nome);
    if (!nome) return { ok: false, erro: "Digite o nome." };
    esc.rodizio_ordem = esc.rodizio_ordem || [];
    esc.cor_por_equipe = esc.cor_por_equipe || [];
    if (esc.rodizio_ordem.includes(nome)) return { ok: false, erro: "Essa equipe já está na lista." };

    // Escolhe a primeira cor da paleta que nenhuma equipe da lista está usando
    const usadas = esc.rodizio_ordem.map((e) => coresDaEquipe(esc, e).forte.slice(1).toUpperCase());
    const livre = PALETA.find(([forte]) => !usadas.includes(forte)) || PALETA[esc.rodizio_ordem.length % PALETA.length];

    esc.rodizio_ordem.push(nome);
    esc.cor_por_equipe = esc.cor_por_equipe.filter((c) => c.equipe !== nome);
    esc.cor_por_equipe.push({ equipe: nome, cor_nome: livre[0], cor_data: livre[1] });
    return salvar() ? { ok: true } : { ok: false, erro: "Não foi possível salvar." };
  }

  // Corrige o nome de uma equipe. As datas em que ela está escalada
  // passam a mostrar o nome novo (a cor continua a mesma).
  function renomearEquipe(idEscala, antigo, novo) {
    const esc = escala(idEscala);
    novo = normalizarNome(novo);
    if (!novo) return { ok: false, erro: "Digite o nome." };
    if (novo === antigo) return { ok: true };
    if (esc.rodizio_ordem.includes(novo)) return { ok: false, erro: "Já existe uma equipe com esse nome." };

    esc.rodizio_ordem = esc.rodizio_ordem.map((e) => (e === antigo ? novo : e));
    (esc.cor_por_equipe || []).forEach((c) => { if (c.equipe === antigo) c.equipe = novo; });
    esc.datas.forEach((d) => {
      if (d.equipe === antigo) d.equipe = novo;
      if (d.equipe_oficial === antigo) d.equipe_oficial = novo;
    });
    return salvar() ? { ok: true } : { ok: false, erro: "Não foi possível salvar." };
  }

  // Tira a equipe do rodízio. As datas em que ela já está escalada
  // NÃO mudam (troque pela tela do mês, se precisar).
  function removerEquipe(idEscala, nome) {
    const esc = escala(idEscala);
    esc.rodizio_ordem = esc.rodizio_ordem.filter((e) => e !== nome);
    return salvar() ? { ok: true } : { ok: false, erro: "Não foi possível salvar." };
  }

  // Sobe (-1) ou desce (+1) a equipe na ordem do rodízio
  function moverEquipe(idEscala, nome, direcao) {
    const lista = escala(idEscala).rodizio_ordem;
    const i = lista.indexOf(nome);
    const j = i + direcao;
    if (i < 0 || j < 0 || j >= lista.length) return { ok: true };
    [lista[i], lista[j]] = [lista[j], lista[i]];
    return salvar() ? { ok: true } : { ok: false, erro: "Não foi possível salvar." };
  }

  // ----------------------------------------------------------
  // BACKUP
  // ----------------------------------------------------------

  // Texto JSON com os dados atuais (inclui as trocas), para salvar em arquivo
  function exportar() {
    return JSON.stringify(base, null, 2);
  }

  // Escalas que o app precisa encontrar dentro de um backup
  const ESCALAS_OBRIGATORIAS = [
    "porteiros", "estacionamento", "som_ensaio",
    "auxiliares_sanitarios", "som_reuniao_jovens",
  ];

  // Lê um backup (texto JSON), confere se está certo e passa a usá-lo.
  // Devolve { ok: true } ou { ok: false, erro: "motivo" }.
  function importar(texto) {
    let novo;
    try {
      novo = JSON.parse(texto);
    } catch (e) {
      return { ok: false, erro: "O arquivo não é um backup válido (não é JSON)." };
    }
    if (!novo || typeof novo.ano !== "number" || !Array.isArray(novo.escalas)) {
      return { ok: false, erro: "O arquivo não parece ser um backup deste app." };
    }
    for (const id of ESCALAS_OBRIGATORIAS) {
      const e = novo.escalas.find((x) => x && x.id === id);
      if (!e || !Array.isArray(e.datas)) {
        return { ok: false, erro: `O backup está incompleto (falta a escala "${id}").` };
      }
    }
    const anterior = base;
    base = novo;
    if (!salvar()) {
      base = anterior;
      return { ok: false, erro: "Não foi possível salvar os dados neste aparelho." };
    }
    return { ok: true };
  }

  return {
    carregar, ano, resumoDoMes, mensagemDoMes, NOMES_MESES,
    trocarEscalado, desfazerTroca, temAlteracoes, voltarAosOficiais,
    exportar, importar,
    MARCADORES, modeloMensagem, modeloEhPadrao, salvarModeloMensagem, voltarModeloPadrao,
    listarEscalas, equipesDaEscala, adicionarEquipe, renomearEquipe, removerEquipe, moverEquipe,
  };
})();
