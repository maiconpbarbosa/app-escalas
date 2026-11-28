# Projeto: App para Escalas – CCB Vila Resistência

## 1. O problema (como funciona hoje)
O Maicon organiza as escalas de serviço dos ensaios da CCB Vila Resistência.

Hoje ele usa um Excel (`Escala 2026.xlsx`, aba **PAINEL**):
1. Seleciona o mês na célula B1.
2. A planilha mostra a data do ensaio e quem está escalado em cada função.
3. Ao lado, a planilha monta uma mensagem pronta (ver `MENSAGEM-WHATSAPP.md`).
4. Ele copia a mensagem e envia no grupo de WhatsApp, para os irmãos lembrarem que estão escalados naquele mês.

## 2. O objetivo
Um **app no celular** que substitua o Excel e o Google Planilhas:
- abrir, escolher o mês e ver quem está escalado;
- gerar a mensagem pronta e enviar no WhatsApp com um toque;
- **editar** as escalas (trocas, nomes, duplas) pelo próprio app.

## 3. Quem vai usar
- **Fase 1:** somente o Maicon (celular Android).
- **Fase 2 (futuro):** outras pessoas poderão **consultar**; quem tiver **permissão** poderá **alterar**. Precisa funcionar também em **iPhone**.

## 4. Abordagem técnica proposta (confirmar com o Maicon antes de começar)
- **PWA** (app web instalável): abre no navegador e pode ser adicionado à tela inicial. Funciona em Android e iPhone com um único código, sem Play Store ou App Store.
- **Fase 1:** dados salvos no próprio aparelho (armazenamento local do navegador), com **exportar e importar backup** (arquivo JSON).
- **Fase 2:** dados na nuvem com login e permissões (ex.: Supabase ou Firebase). A Fase 1 deve ser estruturada para facilitar essa migração (separar a camada de dados da interface).
- Desenvolvimento no notebook do Maicon com Claude Code; ele testa no navegador do notebook a cada mudança.
- Publicação futura com link fixo (ex.: GitHub Pages) para abrir no celular.

## 5. Funcionalidades da Fase 1
1. **Tela do mês:** escolher o mês e ver a data do ensaio e os escalados por função.
2. **Mensagem pronta:** no modelo do Excel, com botões **Copiar** e **Enviar no WhatsApp** (link `https://wa.me/?text=...`, que abre o WhatsApp para escolher o grupo).
3. **Edição:** trocar o escalado de uma data; editar listas de duplas e irmãos; editar o texto da mensagem.
4. **Dados iniciais:** carregar `dados/escalas-2027.json`.
5. **Backup:** exportar e importar os dados.
6. Visual seguindo as escalas impressas (cores por dupla, ver seção 7).

A mensagem do WhatsApp é **somente para o ensaio** (a Reunião de Jovens não entra na mensagem, mas a escala existe e pode ser consultada no app).

## 6. Regras das escalas
- **Ensaio:** 1 por mês, sempre no **2º sábado do mês**.
- **Reunião de Jovens:** **todos os domingos** (só Operadores de Som).
- **Rodízio:** ordem fixa da lista, repetida em ciclo; o ano seguinte continua de onde o anterior parou.
- **Quem serve:**
  - Operadores de Som, Estacionamento e Porteiros: **somente irmãos (homens)**.
  - Auxiliares da Porta e Sanitários: **somente irmãs (mulheres)**.
- **Auxiliares da Porta e Sanitários** é uma escala única em duplas: o 1º nome é da Porta e o 2º é do Sanitário (ex.: INÊS / ISMARITA).
- **Porteiros:** duplas, mais um trio (GONÇALVES / GIDEÃO / ADALBERTO).
- **Estacionamento** e **Som:** um irmão por data.

### Funções no ensaio (2027)
| Função | Equipes (ordem do rodízio) |
|---|---|
| Porteiros | João Rosário/José Valmir, Nelson/Emerson, Gonçalves/Gideão/Adalberto, Vinicius/Moisés, Luis/José Bralia |
| Estacionamento | Anderson, Ivo, Marquinhos |
| Operador de Som (ensaio) | Reinaldo, Luiz Claudio, Marcelo, Naldo |
| Auxiliar da Porta / Sanitário | Inês/Ismarita, Ivone/Maria Aparecida, Ana/Olivina, Iolanda/Olga, Cleuza/Rose, Neiva/Josiane, Lorena/Tereza, Marina/Vanilda |
| Operador de Som (Reunião de Jovens, domingos) | Naldo, Luiz Claudio, Thiago, Sidinei |

Datas dos ensaios 2027: 09/01, 13/02, 13/03, 10/04, 08/05, 12/06, 10/07, 14/08, 11/09, 09/10, 13/11, 11/12.

Os dados completos, data a data, estão em `dados/escalas-2027.json`.

## 7. Identidade visual (já aprovada nas escalas impressas)
- Cabeçalho escuro (`#1E2A3A`), texto claro, fonte sem serifa (Segoe UI ou similar).
- Cada equipe tem uma cor, na ordem: azul, verde, laranja, marrom, lilás, amarelo, rosa, verde-água (códigos no JSON: `cor_nome` mais forte e `cor_data` mais clara). Letras sempre pretas sobre as cores.
- Textos fixos usados nas escalas:
  - Referência: "Escala referente aos ensaios da CCB Vila Resistência."
  - Trocas (irmãos): "Caso algum irmão escalado não possa comparecer, por gentileza avise outro irmão para atender em seu lugar."
  - Trocas (irmãs): "Caso alguma irmã escalada não possa comparecer, por gentileza avise outra irmã para atender em seu lugar."
  - Obs.: "Para receber a escala impressa, fale com os irmãos da administração."

## 8. Arquivos relacionados (fora desta pasta)
- `Escalas Vila Resistência\2027\`: planilhas, PDFs individuais e imagens para WhatsApp de cada escala.
