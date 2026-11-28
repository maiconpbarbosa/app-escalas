# App para Escalas – instruções para a IA

> Este arquivo é lido automaticamente pelo Claude Code ao abrir esta pasta.
> Ele existe para a IA **não se perder** entre uma sessão e outra.

## Antes de qualquer tarefa (obrigatório)
1. Leia `docs/PROJETO.md`: a ideia, o objetivo e as regras do app.
2. Leia `docs/ANDAMENTO.md`: o que já foi feito, o que está em andamento e o próximo passo.
3. Leia `docs/DECISOES.md`: decisões já tomadas, que **não** devem ser rediscutidas sem o Maicon pedir.
4. Se a tarefa envolver escalas, use `dados/escalas-2027.json` como fonte oficial dos dados.

Depois de ler, resuma em 2 ou 3 linhas para o Maicon onde o projeto está, antes de começar.

## Ao terminar qualquer tarefa (obrigatório)
1. Atualize `docs/ANDAMENTO.md`:
   - mova o item para "Concluído" com a data;
   - escreva o "Próximo passo" de forma que outra IA consiga continuar sem perguntar nada.
2. Se uma decisão nova foi tomada (tecnologia, layout, regra), registre em `docs/DECISOES.md` com a data e o motivo.
3. Diga ao Maicon como testar a mudança no navegador do notebook.

## Regras de trabalho
- Fale sempre em **português do Brasil**, de forma simples. O Maicon não é programador.
- Trabalhe em **passos pequenos**: uma funcionalidade por vez, testável no navegador.
- **Não mude o escopo** nem troque a tecnologia sem perguntar.
- **Não apague** arquivos nem dados sem confirmação.
- Antes de alterar algo grande, explique em poucas linhas o que vai fazer.
- Mantenha o código simples e comentado em português nos pontos importantes.
- Se não tiver certeza de algo sobre as escalas, **pergunte** em vez de inventar.

## Mapa da pasta
```
App para Escalas/
├── CLAUDE.md               ← este arquivo (regras para a IA)
├── docs/
│   ├── PROJETO.md          ← ideia, objetivo, funcionalidades e regras das escalas
│   ├── ANDAMENTO.md        ← diário de progresso (atualizar sempre)
│   ├── DECISOES.md         ← decisões tomadas e motivo
│   └── MENSAGEM-WHATSAPP.md← modelo da mensagem enviada no grupo
├── dados/
│   └── escalas-2027.json   ← escalas oficiais de 2027 (aprovadas)
├── index.html, css/, js/  ← código do app (ver docs/ANDAMENTO.md)
├── servidor.js, abrir-app.bat ← abrir o app no navegador (http://localhost:8080)
├── manifest.webmanifest    ← configuração do PWA
├── service-worker.js       ← abre o app sem internet (atualizar VERSAO ao mudar arquivos)
├── icones/                 ← ícones do app
└── ferramentas/            ← scripts de apoio (ex.: gerar-icones.js)
```
