# Andamento do projeto

> **Regra:** toda IA que trabalhar neste projeto deve ler este arquivo no início
> e atualizá-lo ao final de cada tarefa.

## Situação atual
**Fase:** Fase 1 em desenvolvimento. Prontos e testados no navegador: **tela do mês**, **mensagem pronta do WhatsApp** e **troca do escalado de uma data** **backup (exportar/importar)** e **PWA instalável** (ícones + service worker; abre sem internet). Falta **publicar** com link https para usar no celular.

### Como o código está organizado
- `index.html`: página única do app (inclui o `<dialog id="janela-troca">`).
- `css/estilo.css`: visual (cabeçalho `#1E2A3A`, cores por equipe, pensado para celular).
- `js/dados.js`: **camada de dados** (objeto `Dados`). Só ela lê e grava dados. Na Fase 2, trocar só este arquivo para a nuvem.
  - Leitura: `carregar()` (usa as trocas salvas no `localStorage`, chave `escalas-dados`; se não houver, lê `dados/escalas-2027.json`), `ano()`, `resumoDoMes(mes)`, `mensagemDoMes(mes)`, `NOMES_MESES`.
  - Edição: `trocarEscalado(idEscala, data, novoNome, parte?)`, `desfazerTroca(idEscala, data)`, `temAlteracoes()`, `voltarAosOficiais()`.
  - Backup: `exportar()` (texto JSON com as trocas) e `importar(texto)` (confere `ano`, `escalas` e as 5 escalas obrigatórias; devolve `{ok}` ou `{ok:false, erro}`).
  - Ao trocar, o nome oficial fica guardado no campo `equipe_oficial` da data (é assim que a tela mostra "trocado" e permite desfazer).
  - Porta/Sanitário: `parte` 0 = Auxiliar da Porta, 1 = Sanitário. Escolher da lista troca a dupla inteira; digitar um nome troca só aquela irmã.
  - O modelo da mensagem fica na constante `MODELO_MENSAGEM` (marcadores `{MES}`, `{DATA}`, `{PORTEIROS}`, `{ESTACIONAMENTO}`, `{SOM}`, `{AUXILIAR DA PORTA}`, `{SANITÁRIO}`).
- `js/tela-mes.js`: tela do mês (seletor de mês + cartões "Ensaio", "Mensagem para o WhatsApp" e "Reunião de Jovens"). Tocar em um nome abre a janela de troca (`abrirTroca`). Quando há trocas, aparece no fim o botão "Voltar aos dados oficiais" (pede confirmação).
- `js/backup.js`: cartão "Backup" no fim da página (fixo no `index.html`). Exportar baixa `escalas-backup-AAAA-MM-DD.json`; Importar abre a escolha de arquivo, pede confirmação, substitui os dados e recarrega a página.
- `manifest.webmanifest`: configuração do PWA (nome, cores, ícones).
- `service-worker.js`: guarda os arquivos para abrir sem internet. Estratégia "internet primeiro" (sempre pega a versão nova se houver conexão). **Ao criar um arquivo novo no app, incluí-lo em `ARQUIVOS` e aumentar `VERSAO`** (hoje `escalas-v1`).
- `icones/`: `icone-192.png`, `icone-512.png` (também usado como maskable) e `apple-touch-icon.png` (iPhone). Gerados por `ferramentas/gerar-icones.js` (Node puro; rodar `node ferramentas/gerar-icones.js` para refazer).
- `servidor.js` + `abrir-app.bat`: servidor local (Node, sem dependências) na porta 8080. Necessário porque o navegador não lê o JSON se a página for aberta com dois cliques.
- `.claude/launch.json`: configuração para o Claude Code abrir o app no navegador interno.

## Próximo passo
1. **Publicar o app com link https fixo** para o Maicon instalar no Android. O service worker e a instalação só funcionam em https (ou localhost); por isso o celular não consegue testar pelo IP do notebook.
   - Sugestão registrada: **GitHub Pages**. Precisa de: conta no GitHub do Maicon (ele cria e faz o login, a IA não cria contas nem digita senhas), um repositório (ex.: `app-escalas`) e enviar os arquivos (pelo site do GitHub, arrastando a pasta, ou com `git`/`gh` se instalados).
   - Os arquivos `.claude/`, `servidor.js` e `abrir-app.bat` podem ir junto sem atrapalhar. Perguntar se o Maicon aceita o repositório público (os nomes dos irmãos ficam visíveis para quem tiver o link). Perguntar antes; alternativa: Netlify/Cloudflare Pages.
   - Depois de publicado: no Android, abrir o link no Chrome → menu ⋮ → "Instalar app" / "Adicionar à tela inicial".
2. Depois: editar listas de equipes (nomes e duplas) e editar o texto da mensagem (`MODELO_MENSAGEM`).

Observações de teste:
- No navegador interno do Claude Code, o botão Copiar só funciona com clique de verdade (chamar `.click()` por script é bloqueado). Isso é normal.
- Para testar "Voltar aos dados oficiais" por script, substitua `window.confirm` antes.
- Para testar a importação por script: montar um `File` com `DataTransfer`, colocar em `#arquivo-backup` e disparar `change` (com `window.confirm` substituído). Evitar clicar em "Exportar" de verdade nos testes, porque baixa um arquivo no computador.
- Para testar sem internet: com o app já aberto uma vez, parar o servidor (preview_stop) e recarregar; conferir com `curl` que o servidor está mesmo desligado (pelo navegador, o service worker responde até endereços que não existem).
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

## Pendências e dúvidas em aberto
- Confirmar o emoji final da mensagem (por enquanto 🙏).
- Definir onde publicar o app para abrir no celular (sugestão: GitHub Pages, que exige criar um repositório no GitHub). Decidir se pode ser público (nomes dos irmãos ficam visíveis a quem tiver o link).
- Fase 2: escolher o serviço de nuvem e login (Supabase ou Firebase).
