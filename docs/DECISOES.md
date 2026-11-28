# Decisões do projeto

> Registre aqui toda decisão importante, com a data e o motivo.
> Não rediscuta uma decisão já registrada, a menos que o Maicon peça.

| Data | Decisão | Motivo |
|---|---|---|
| 28/11/2026 | O app substitui o Excel e o Google Planilhas para consultar a escala e gerar a mensagem do WhatsApp. | Pedido do Maicon: verificar tudo pelo celular. |
| 28/11/2026 | Fase 1 só para o Maicon, com edição. Fase 2: outros consultam, e com permissão editam. | Começar simples e crescer depois. |
| 28/11/2026 | Precisa funcionar em Android e iPhone. | O Maicon usa Android, mas futuros usuários podem ter iPhone. |
| 28/11/2026 | A mensagem do WhatsApp é só do ensaio (a Reunião de Jovens não entra na mensagem). | Resposta do Maicon. |
| 28/11/2026 | Desenvolvimento no notebook com Claude Code, testando no navegador a cada mudança. | O Maicon quer acompanhar o código e testar localmente. |
| 28/11/2026 | Abordagem proposta: PWA (a confirmar antes de começar). | Um único código para Android e iPhone, sem loja de apps. |
| 28/11/2026 | Abordagem PWA confirmada: HTML, CSS e JavaScript puros, sem frameworks e sem instalar pacotes. | O Maicon aprovou; código simples de acompanhar e funciona em Android e iPhone. |
| 28/11/2026 | Leitura de dados isolada em `js/dados.js`; a tela nunca lê o JSON diretamente. | Facilitar a troca para a nuvem na Fase 2. |
| 28/11/2026 | Teste local pelo `abrir-app.bat` (servidor Node em http://localhost:8080). | O navegador bloqueia a leitura do JSON quando a página é aberta com dois cliques. |
| 28/11/2026 | Na tela do mês, a dupla Porta/Sanitário aparece separada: 1º nome em "Auxiliar da Porta" e 2º em "Sanitário". | Regra da escala (PROJETO.md, seção 6) e igual à mensagem do WhatsApp. |
| 28/11/2026 | A mensagem do WhatsApp aparece na própria tela do mês, entre o ensaio e a Reunião de Jovens, com os botões Copiar e Enviar no WhatsApp. | Fica tudo em uma tela só, como no PAINEL do Excel. |
| 28/11/2026 | Trocas ficam salvas no navegador do aparelho (`localStorage`), guardando também o nome oficial de cada data trocada. | Fase 1 sem nuvem; guardar o oficial permite marcar "trocado" e desfazer. |
| 28/11/2026 | Porta/Sanitário: escolher da lista troca a dupla inteira; digitar um nome troca só aquela irmã. | As duplas são fixas, mas às vezes só uma irmã falta. |
| 28/11/2026 | O próximo passo é o backup (antes de editar listas e texto). | Com as trocas salvas só no aparelho, o backup evita perder dados. |
| 28/11/2026 | Backup em arquivo .json (o mesmo formato de `dados/escalas-2027.json`, com as trocas), exportado para Downloads e importado com confirmação. | Simples, funciona sem internet e o arquivo pode ser guardado no Google Drive ou enviado para outro aparelho. |
| 28/11/2026 | O próximo passo é deixar o app instalável no celular e publicá-lo, antes de editar listas e texto. | Assim o Maicon já pode começar a usar no Android. |
| 28/11/2026 | Service worker com estratégia "internet primeiro" (cópia no aparelho só quando estiver sem internet). | As mudanças aparecem na hora, sem o Maicon precisar limpar nada, e o app ainda abre sem internet. |
| 28/11/2026 | Ícones gerados por script próprio (`ferramentas/gerar-icones.js`), sem programas extras. | Manter o projeto sem dependências; dá para refazer o ícone a qualquer momento. |
| 28/11/2026 | Publicado no GitHub Pages, repositório **público** `maiconpbarbosa/app-escalas`. | Aprovado pelo Maicon, ciente de que os nomes das escalas ficam visíveis a quem tiver o link. Gratuito e com https (necessário para instalar no celular). |
| 28/11/2026 | Edição das equipes em uma aba própria ("Equipes"), separada da tela do mês. | A tela do mês continua simples para o uso do dia a dia. |
| 28/11/2026 | Editar a lista não refaz o rodízio: corrigir nome corrige também as datas; remover tira só da lista; as datas já escaladas só mudam pela troca na aba Mês. | Evita mudar sem querer as escalas de 2027 já aprovadas. Refazer o rodízio automaticamente fica para quando o Maicon pedir. |
| 28/11/2026 | O texto da mensagem é editado pelo próprio app; o texto padrão continua no código e o editado fica salvo nos dados do aparelho (e no backup). | O Maicon pode mudar a mensagem sozinho pelo celular, sem precisar de programação, e sempre pode voltar ao padrão. |
