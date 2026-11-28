# Andamento do projeto

> **Regra:** toda IA que trabalhar neste projeto deve ler este arquivo no início
> e atualizá-lo ao final de cada tarefa.

## Situação atual
**Fase:** Fase 1 em desenvolvimento. Prontos e testados no navegador: **tela do mês**, **mensagem pronta do WhatsApp** e **troca do escalado de uma data** **backup (exportar/importar)** e **PWA instalável** (ícones + service worker; abre sem internet). **Publicado** em https://maiconpbarbosa.github.io/app-escalas/

### Como o código está organizado
- `index.html`: página única do app (inclui o `<dialog id="janela-troca">`).
- `css/estilo.css`: visual (cabeçalho `#1E2A3A`, cores por equipe, pensado para celular).
- `js/dados.js`: **camada de dados** (objeto `Dados`). Só ela lê e grava dados. Na Fase 2, trocar só este arquivo para a nuvem.
  - Leitura: `carregar()` (usa as trocas salvas no `localStorage`, chave `escalas-dados`; se não houver, lê `dados/escalas-2027.json`), `ano()`, `resumoDoMes(mes)`, `mensagemDoMes(mes)`, `NOMES_MESES`.
  - Edição: `trocarEscalado(idEscala, data, novoNome, parte?)`, `desfazerTroca(idEscala, data)`, `temAlteracoes()`, `voltarAosOficiais()`.
  - Texto da mensagem: `MODELO_MENSAGEM` é o texto **padrão**; o texto editado pelo Maicon fica em `base.modelo_mensagem` (vai no backup; some ao "Voltar aos dados oficiais"). Funções: `modeloMensagem()`, `modeloEhPadrao()`, `salvarModeloMensagem(texto)`, `voltarModeloPadrao()`, lista `MARCADORES`.
  - Equipes: `listarEscalas()`, `equipesDaEscala(id)`, `adicionarEquipe(id, nome)`, `renomearEquipe(id, antigo, novo)`, `removerEquipe(id, nome)`, `moverEquipe(id, nome, ±1)` (todas devolvem `{ok}` ou `{ok:false, erro}`). Nomes normalizados em maiúsculas com " / ". Nova equipe recebe a 1ª cor livre da `PALETA` (8 cores das escalas impressas). Corrigir nome também corrige as datas (e `equipe_oficial`). Remover tira só da lista; as datas já escaladas não mudam. Mudar a lista **não** refaz o rodízio.
  - Backup: `exportar()` (texto JSON com as trocas) e `importar(texto)` (confere `ano`, `escalas` e as 5 escalas obrigatórias; devolve `{ok}` ou `{ok:false, erro}`).
  - Ao trocar, o nome oficial fica guardado no campo `equipe_oficial` da data (é assim que a tela mostra "trocado" e permite desfazer).
  - Porta/Sanitário: `parte` 0 = Auxiliar da Porta, 1 = Sanitário. Escolher da lista troca a dupla inteira; digitar um nome troca só aquela irmã.
  - O modelo da mensagem fica na constante `MODELO_MENSAGEM` (marcadores `{MES}`, `{DATA}`, `{PORTEIROS}`, `{ESTACIONAMENTO}`, `{SOM}`, `{AUXILIAR DA PORTA}`, `{SANITÁRIO}`).
- `js/tela-mes.js`: tela do mês (seletor de mês + cartões "Ensaio", "Mensagem para o WhatsApp" e "Reunião de Jovens"). Tocar em um nome abre a janela de troca (`abrirTroca`). O botão "✎ Editar texto" no cartão da mensagem abre `abrirEdicaoTexto` (caixa de texto, botões que inserem os marcadores no cursor, Salvar com aviso se faltar marcador, Voltar ao padrão). Quando há trocas, aparece no fim o botão "Voltar aos dados oficiais" (pede confirmação).
- `js/tela-equipes.js`: abas **Mês / Equipes** (alternam `#tela-mes` e `#tela-equipes`; ao voltar para Mês, redesenha) e a tela de equipes: escolher a escala, ↑ ↓ para a ordem, ✎ corrigir nome (`prompt`), ✕ remover (`confirm`), campo para adicionar.
- `js/backup.js`: cartão "Backup" no fim da página (fixo no `index.html`). Exportar baixa `escalas-backup-AAAA-MM-DD.json`; Importar abre a escolha de arquivo, pede confirmação, substitui os dados e recarrega a página.
- `manifest.webmanifest`: configuração do PWA (nome, cores, ícones).
- `service-worker.js`: guarda os arquivos para abrir sem internet. Estratégia "internet primeiro" (sempre pega a versão nova se houver conexão). **Ao criar um arquivo novo no app, incluí-lo em `ARQUIVOS` e aumentar `VERSAO`** (hoje `escalas-v2`).
- `icones/`: `icone-192.png`, `icone-512.png` (também usado como maskable) e `apple-touch-icon.png` (iPhone). Gerados por `ferramentas/gerar-icones.js` (Node puro; rodar `node ferramentas/gerar-icones.js` para refazer).
- `servidor.js` + `abrir-app.bat`: servidor local (Node, sem dependências) na porta 8080. Necessário porque o navegador não lê o JSON se a página for aberta com dois cliques.
- `.claude/launch.json`: configuração para o Claude Code abrir o app no navegador interno.

## Publicação (GitHub Pages)
- Link do app: **https://maiconpbarbosa.github.io/app-escalas/**
- Repositório (público): https://github.com/maiconpbarbosa/app-escalas — branch `main`, pasta raiz. A pasta do notebook já é um repositório Git ligado a ele (`origin`).
- **Para publicar uma mudança:** `git add -A`, `git commit -m "..."` e `git push` (o login do GitHub já está salvo no Git do notebook). O site atualiza em 1 a 2 minutos. Sempre testar no notebook antes e avisar o Maicon antes de enviar.
- O `gh` (GitHub CLI) **não** está instalado; configurações do repositório são feitas pelo site (o Maicon está logado no navegador interno do Claude Code).

## Próximo passo
A **Fase 1 está completa** (tela do mês, mensagem, troca, equipes, texto da mensagem, backup, PWA publicado).
1. O Maicon usa o app no celular e pede ajustes. Fazer um ajuste por vez, testar no notebook e publicar só com autorização.
2. Ideias para depois (só se o Maicon pedir): montar o rodízio automaticamente a partir da lista (ex.: escalas de 2028); confirmar o emoji final; Fase 2 (nuvem, login e permissões — escolher Supabase ou Firebase).

Observações de teste:
- No navegador interno do Claude Code, o botão Copiar só funciona com clique de verdade (chamar `.click()` por script é bloqueado). Isso é normal.
- Para testar "Voltar aos dados oficiais" por script, substitua `window.confirm` antes.
- Para testar a importação por script: montar um `File` com `DataTransfer`, colocar em `#arquivo-backup` e disparar `change` (com `window.confirm` substituído). Evitar clicar em "Exportar" de verdade nos testes, porque baixa um arquivo no computador.
- Para testar sem internet: com o app já aberto uma vez, parar o servidor (preview_stop) e recarregar; conferir com `curl` que o servidor está mesmo desligado (pelo navegador, o service worker responde até endereços que não existem).
- Para testar a tela de equipes por script: substituir `window.prompt`, `window.confirm` e `window.alert` antes de clicar nos botões.
- Atenção: se o arquivo `dados/escalas-2027.json` for alterado, o app continua usando a cópia salva no navegador até tocar em "Voltar aos dados oficiais".

## Em andamento
- (nada)

## Concluído
- **28/11/2026:** levantamento do fluxo atual (Excel, aba PAINEL), definição do objetivo e das fases, escalas de 2027 aprovadas e exportadas para `dados/escalas-2027.json`, modelo da mensagem transcrito em `MENSAGEM-WHATSAPP.md`.
- **28/11/2026:** abordagem PWA confirmada pelo Maicon. Criada a estrutura inicial do app e a **tela do mês** (escolher mês com lista ou setas; mostra data do ensaio, escalados por função com a cor da equipe e os domingos da Reunião de Jovens). Abre no mês atual quando for 2027; antes disso, no último mês visto ou em janeiro. Testado no navegador em tamanho de celular.
- **28/11/2026:** **mensagem pronta do WhatsApp** na tela do mês, igual ao modelo do Excel, com o título já com a data completa (ex.: `FEVEREIRO 13/02/2027`) e Auxiliar da Porta/Sanitário separados. Botões **Copiar** e **Enviar no WhatsApp**. Testado no navegador.
- **28/11/2026:** **troca do escalado de uma data** (ensaio e Reunião de Jovens): tocar no nome, escolher da lista do rodízio ou digitar outro nome. Marca "trocado", permite "Voltar ao oficial" por item e "Voltar aos dados oficiais" geral. Trocas salvas no aparelho e refletidas na mensagem. Testado no navegador (troca, troca só do Sanitário, recarregar a página, desfazer, voltar aos oficiais).

- **28/11/2026:** **backup**: exportar (baixa um arquivo .json com todos os dados e trocas) e importar (confere o arquivo, pede confirmação e substitui). Testado no navegador: exportar, importar válido e três arquivos inválidos com mensagens de erro.

- **28/11/2026:** **PWA instalável**: ícones (cartão branco com faixas coloridas sobre fundo `#1E2A3A`), manifest completo, ajustes para iPhone e service worker. Testado no navegador: service worker ativo, 11 arquivos guardados e o app abriu com o servidor desligado.

- **28/11/2026:** **publicado no GitHub Pages** (repositório público `maiconpbarbosa/app-escalas`). Testado no link: dados carregam, service worker ativo, 11 arquivos guardados.
- **28/11/2026:** título da mensagem alterado a pedido do Maicon para começar com "A PAZ DE DEUS": `*A PAZ DE DEUS IRMÃOS E IRMÃS ESCALADOS PARA O ENSAIO DO MÊS DE ...*` (em `js/dados.js` e `docs/MENSAGEM-WHATSAPP.md`). Testado e publicado com a autorização do Maicon.
- **28/11/2026:** a pedido do Maicon, "A PAZ DE DEUS" passou para uma linha própria, sem negrito, seguida de uma linha em branco e do título em negrito `*IRMÃOS E IRMÃS ESCALADOS ...*`. Testado e publicado com a autorização do Maicon.
- **28/11/2026:** **edição das listas de equipes** (nova aba "Equipes"): adicionar, corrigir nome, mudar a ordem e remover, para as 5 escalas. Testado no notebook (inclusive a correção de nome aparecendo na tela do mês e na mensagem). Publicado com a autorização do Maicon.
- **28/11/2026:** **edição do texto da mensagem pelo app** (botão "✎ Editar texto"). Testado no notebook: salvar, inserir marcador, aviso de marcador faltando, continua após recarregar, vai no backup, voltar ao padrão. Publicado com a autorização do Maicon.

## Pendências e dúvidas em aberto
- Confirmar o emoji final da mensagem (por enquanto 🙏).
- Fase 2: escolher o serviço de nuvem e login (Supabase ou Firebase).
