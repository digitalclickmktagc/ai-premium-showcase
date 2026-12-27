# Progresso da migração para o design system

Controle das etapas `/ds-1-diagnostico` a `/ds-5-revisao`.
Fonte da verdade: `DESIGN.md` na raiz.

| Etapa | Estado | Quando |
|---|---|---|
| 1 · Diagnóstico | ✅ concluída | 27/12/2026 |
| 2 · Fundação (tokens, fontes, tema) | ✅ concluída | 27/12/2026 |
| 3 · Componentes base | ⬜ a fazer | — |
| 4 · Telas | ⬜ a fazer | — |
| 5 · Revisão final | ⬜ a fazer | — |

**Próximo comando:** `/ds-3-componentes`

---

## Decisão do usuário — vale para todas as etapas

> **"Não mexa em navegação, apenas na estética mesmo."** (27/12/2026)

Em qualquer etapa daqui em diante:

- **Não alterar a navegação.** A barra lateral fica com os 16 itens e os 6
  blocos que tem hoje, nos mesmos lugares. **Não condensar em 5 grupos**, que é
  o que a seção 6 do DESIGN.md pede — esse item está **dispensado por decisão
  do usuário**, e o DESIGN.md diz que em conflito vale o pedido do usuário.
- **Não mudar rota, menu, ordem de item nem nome de tela.** Onde cada coisa é
  encontrada continua igual.
- **Vale mexer na aparência da barra lateral:** cor do item ativo, fundo roxo
  suave, tipografia, espaçamento, largura, estado de passagem do mouse.
- Se alguma mudança visual só for possível mexendo em navegação, **pare e
  pergunte** em vez de fazer.

---

# Etapa 1 — Diagnóstico

Nenhuma linha de código do projeto foi alterada nesta etapa.

## 1. Como o projeto está estilizado hoje

| Item | O que é |
|---|---|
| Framework | React 18 + Vite 5 + TypeScript |
| Estilo | **Tailwind 3.4** com `tailwindcss-animate`, `clsx`, `tailwind-merge` |
| Componentes | **shadcn/ui** sobre Radix (27 pacotes `@radix-ui`), 48 arquivos em `src/components/ui/` |
| Ícones | **Lucide** — já é o conjunto que o DESIGN.md pede |
| Gráficos | Recharts |
| Avisos | Sonner |
| CSS próprio | `src/index.css` (781 linhas) e `src/App.css` (42) |

### Tokens: já existem, e isso muda tudo no plano

O projeto **já usa variáveis CSS** no padrão shadcn (`--background`, `--foreground`,
`--primary`, `--border`, `--card`…), em HSL, ligadas ao tema do Tailwind em
`tailwind.config.ts`. E **64 dos 69** arquivos `.tsx` do app já usam as classes
de token (`bg-card`, `text-muted-foreground`, `border-border`).

Consequência prática: **trocar o valor dos tokens repinta quase o sistema
inteiro sozinho**, sem tocar em componente. Esta é a maior alavanca da migração
e o motivo de a Etapa 2 vir antes de tudo.

### Tema claro e escuro: o mecanismo certo já está lá

`src/calendar-app/theme.tsx` aplica `data-theme="light"|"dark"` no `<body>`,
com `useLayoutEffect` (antes da pintura) e salvando em `localStorage`. É
exatamente o que a seção 7 do DESIGN.md pede. Portais de diálogo e toast herdam
os tokens porque eles vivem no `body`, não num `div`.

Faltam duas coisas da seção 7:
- **Não há a opção "Sistema"** no seletor. Hoje é um botão de alternar entre
  dois estados; o sistema operacional só é seguido enquanto a pessoa nunca
  escolheu, e não há como voltar a esse modo.
- O tema é aplicado no primeiro render do React, não antes do HTML aparecer, o
  que ainda permite um piscar na primeira carga.

### Fontes

Carregadas hoje: **Bricolage Grotesque** (títulos), **Inter** (interface) e
**Manrope** (carregada, sem uso aparente).

O DESIGN.md pede **Outfit** + **Inter**. Ou seja: Inter já está certa;
Bricolage precisa virar Outfit; Manrope pode sair e economiza uma fonte na
carga da página.

## 2. Valores soltos no código — a contagem

| O que | Quantos | Onde |
|---|---|---|
| Cores em hex | **79** em 24 arquivos | 66 deles em `src/calendar-app/*.ts` (regras), só 7 em telas e componentes |
| Cores em `rgb()`/`rgba()` | **128** | quase todas em `src/index.css` |
| Cores de paleta do Tailwind (`text-amber-600`…) | **151** em 37 arquivos | telas e componentes |
| `rounded-full` | **73** | telas e componentes |

**O detalhe que importa:** os 79 hex **não estão espalhados pelas telas**. Estão
concentrados nos arquivos de regra (`status.ts`, `finance.ts`, `agenda.ts`,
`proposals.ts`, `contracts.ts`, `utils.ts`), onde servem de cor de status, cor
de cliente e cor de série de gráfico. São poucos valores repetidos:

`#8b5cf6` (9×) · `#22c55e` (9×) · `#f59e0b` (8×) · `#ef4444` (8×) ·
`#94a3b8` (6×) · `#f97316` (5×) · `#3b82f6` (5×) · `#a855f7` (4×)

Quase todos têm equivalente direto nas cores semânticas do DESIGN.md. Trocar
esses oito valores por tokens resolve a maior parte das 79 ocorrências de uma
vez, e é trabalho de **uma tabela**, não de uma varredura tela por tela.

## 3. O que o DESIGN.md proíbe e está no código

A seção 8 ("sinais de feito por IA") bate em pontos reais:

| Proibido | Ocorrências | Onde |
|---|---|---|
| Gradientes | 29 | `index.css` (41 linhas com `gradient`/`glow`), `AdminLayout.tsx`, `LoginPage.tsx` |
| Brilho (glow) | 21 | tokens `--glow-sm/md/lg/xl`, `--glow-primary`, `--glow-accent` |
| Vidro / blur | 15 + 2 `backdrop-blur` | tokens `--glass-bg`, `--glass-border` |
| Fundo preto puro | 1 | `:root` tem `--background: 0 0% 0%` — o tema escuro do app é **#000000**, e o DESIGN.md pede `#0E0B16` |

Esses tokens de gradiente, brilho e vidro vêm da **página de apresentação**
(a landing page, que é escura por desenho), não do painel. É importante separar
os dois: a landing pode continuar como está; o painel é que precisa limpar.

**Nenhum emoji usado como ícone** — esse item da seção 8 já está cumprido.

## 4. Outros pontos contra o DESIGN.md

- **`prefers-reduced-motion` não é respeitado** em lugar nenhum (seção 5).
- **Barra lateral:** 16 itens em 6 blocos (Hoje, Todos os clientes, PRODUÇÃO,
  ESTRATÉGIA, NEGÓCIO, FERRAMENTAS, CLIENTES). O DESIGN.md pede **no máximo 5
  grupos** — **dispensado por decisão do usuário** (ver topo): agrupar é
  navegação, não estética. Largura hoje `w-72` (288px) e `w-64` (256px); o
  pedido é 232px — **essa parte vale**, porque largura é aparência. A versão só
  de ícones (64px) não existe e **fica de fora**, por esconder os rótulos e
  mudar como a pessoa se localiza.
- **Raios:** `--radius: 0.75rem` (12px). O DESIGN.md pede 6px, 10px e 14px.
  Os 73 `rounded-full` precisam ser conferidos um a um — em ponto de status é
  correto, em botão vira "pílula por todo lado".
- **Aviso de ambiente de teste:** hoje é uma pílula `bg-amber-400` com sombra,
  centralizada e chamativa. A seção 6 pede faixa discreta no rodapé, em
  `--bg-subtle`, 12px, **sem cor de destaque**.
- **`tabular-nums`** já usado em 12 arquivos; falta nos demais com números.
- **Anel de foco** já existe (`focus-visible:ring-2` + offset). Falta conferir
  se a cor é o roxo do DESIGN.md.

## 5. Telas e componentes

**25 telas**, sendo 20 administrativas e 5 públicas:

- *Administrativas:* Dashboard, Today, Calendar, ClientView, ClientHub, Agenda,
  Pauta, Ideas, Projects, Dossier, Assessment, Forms, Crm, Commercial, Finance,
  Conciliacao, Configuracoes, Tools, Integrations, Login.
- *Públicas (abertas por link com código):* PublicBooking, PublicContract,
  PublicDossier, PublicForm, PublicProposal.

**88 componentes:** 40 próprios em `src/calendar-app/components/` e 48 do
shadcn/ui em `src/components/ui/`.

**Tamanho:** 10.336 linhas em telas, 10.042 em componentes próprios, 3.958 no
shadcn/ui.

## 6. Plano de menor risco para as etapas 2 a 5

A ordem padrão já é a de menor risco, mas com três ajustes que este diagnóstico
sugere:

1. **Etapa 2 primeiro, e ela sozinha resolve muito.** Como 64 de 69 arquivos já
   usam tokens, trocar os valores em `:root` e `[data-theme="dark"]` repinta o
   sistema quase todo sem tocar em componente. Fazer isso **sem remover** os
   tokens antigos (`--glow-*`, `--glass-*`, `--gradient-*`), que a landing page
   ainda usa.
2. **Separar painel e landing page desde o começo.** O seletor
   `body.calendar-route` já existe e isola os dois. Toda mudança do design
   system deve ficar dentro dele; a landing page fica fora do escopo.
3. **Na Etapa 3, começar pelo `src/components/ui/`**, não pelos componentes
   próprios: button, input, card, table, badge, dialog e sheet são a base de
   tudo. Manter nomes e props, como o skill manda.
4. **Etapa 4 com a tela piloto "Todos os clientes"**, como o DESIGN.md sugere na
   seção 11, com capturas nos dois temas antes e depois.
5. **Deixar a tabela de cores de status para a Etapa 5**, quando os tokens já
   existirem: são 8 valores que resolvem 79 ocorrências.

## 7. Riscos encontrados

| Risco | Por quê | Como reduzir |
|---|---|---|
| **Quebrar o que acabou de ser testado** | O sistema tem **749 testes** passando e acabou de receber as 9 etapas do cadastro único | Rodar `npx vitest run` ao fim de cada etapa; o skill já manda commitar por etapa |
| **Mexer na landing page sem querer** | Ela compartilha o `index.css` e depende de gradiente, glow e vidro | Toda regra nova dentro de `body.calendar-route`; não remover token antigo na Etapa 2 |
| **Tema escuro hoje é preto puro** | `:root` vale para a landing **e** para o painel no escuro | Na Etapa 2, definir o escuro do painel em `body.calendar-route[data-theme="dark"]`, sem tocar no `:root` |
| ~~Condensar a barra lateral~~ | — | **Resolvido:** o usuário decidiu não mexer em navegação. Ver "Decisão do usuário" no topo. O risco deixou de existir porque o trabalho não será feito. |
| **As 5 telas públicas são contratos e propostas** | O que o cliente final assina e lê | Tratar por último e com cuidado redobrado; não alterar texto nenhum, só aparência |
| **Trocar Bricolage por Outfit muda a altura dos títulos** | Métricas de fonte diferentes podem reflowar telas densas | Conferir as telas mais densas (CRM, Financeiro, Pauta) logo depois da Etapa 2 |
| **Contraste no tema claro** | O DESIGN.md exige 4.5:1 e `--text-faint` é `#8C86A0` | Medir na Etapa 5, nos dois temas |

## 8. O que já está certo e não precisa de trabalho

- Lucide como conjunto único de ícones.
- Tokens CSS ligados ao Tailwind, com 93% dos arquivos já consumindo.
- Mecanismo de tema por `data-theme` no `body`, com portais herdando.
- Inter como fonte de interface.
- Nenhum emoji usado como ícone.
- Anel de foco visível por teclado já implementado.
- Textos da interface já em português do Brasil.


---

# Etapa 2 — Fundação

## O que foi feito

| Item | Onde |
|---|---|
| Tokens de cor das §2, §4 e §5, nos dois temas | `src/index.css` |
| Tokens ligados ao Tailwind, sem remover nada | `tailwind.config.ts` |
| Fonte Outfit (títulos) + Inter (interface), `display=swap` | `index.html`, `src/index.css` |
| Seletor de tema com Claro, Escuro e Sistema | `src/calendar-app/theme.tsx` |
| Tema aplicado antes do React montar | `index.html` |
| Escala tipográfica da §3 como classes | `src/index.css` |
| `prefers-reduced-motion` respeitado (§5) | `src/index.css` |

## Como usar os tokens

**Cores** — classes novas do Tailwind, que funcionam nos dois temas sozinhas:

| Classe | É o quê |
|---|---|
| `bg-brand` `text-brand` `border-brand` | roxo `#8338EC` |
| `bg-brand-soft` `text-brand-hover` | roxo suave e roxo de hover |
| `bg-orange` `bg-orange-soft` | laranja `#FB5607`, no máximo 3% da tela |
| `bg-surface` `bg-surface-hover` `bg-surface-subtle` | card, hover, fundo da área |
| `text-ink` `text-ink-muted` `text-ink-faint` | texto, secundário, fraco |
| `border-border-strong` | borda forte |
| `text-success` `text-warning` `text-error` | semânticas |

Aceitam opacidade: `bg-success/12` é a "versão suave para fundo de badge" que a §2
pede, sem precisar de um token extra.

As classes antigas do shadcn (`bg-card`, `text-muted-foreground`, `border-border`…)
**continuam funcionando** e agora apontam para os valores do DESIGN.md. Por isso
o sistema inteiro mudou de cor sem nenhum componente ter sido editado.

**Tipografia** — `ds-display`, `ds-h1`, `ds-h2`, `ds-h3`, `ds-body`, `ds-small`,
`ds-label` e `ds-num` (números alinhados em coluna).

**Forma e movimento** — `rounded-lg` = 10px (cards), `rounded-md` = 8px,
`rounded-sm` = 6px (inputs, botões, badges), `rounded-modal` = 14px.
`shadow-float` é a única sombra permitida, só em elemento flutuante.
`duration-fast` = 120ms e `duration-DEFAULT` = 160ms.

## Decisões tomadas nesta etapa

**Os tokens vivem em `body.calendar-route`, não em `:root`.** O skill pedia
`:root` para o claro. Mas `:root` é da página de apresentação, que é escura por
desenho — pôr o tema claro ali deixaria a landing branca. Os dois blocos novos
são `body.calendar-route[data-theme="light"]` e `[data-theme="dark"]`. Foi o
plano de menor risco que a Etapa 1 já tinha previsto, e está verificado: a
landing continua com fundo preto, raio de 12px e seus tokens de brilho e
gradiente intactos.

**O tema escuro deixou de ser preto puro.** Antes caía no `:root` (`#000000`),
que a §2 proíbe. Agora é `#0E0B16`.

**Nada foi removido.** Os tokens `--glow-*`, `--glass-*` e `--gradient-*`
continuam onde estavam, porque a landing os usa. Limpar o painel deles é
trabalho das etapas 3 e 4.

**As 38 telas que usam `.font-display` não foram editadas.** Dentro do painel,
`.font-display` e `.font-bricolage` passam a resolver para Outfit. Uma regra de
CSS no lugar de 38 arquivos mexidos.

**O seletor continua um botão do tamanho de um ícone**, agora abrindo um menu
com as três opções. Assim os três lugares que já o usavam — rodapé do menu,
login e visão do cliente — não precisaram de nenhuma alteração.

## Achados que ficam para as próximas etapas

### 1. Contraste — resolvido, com uma correção do que eu havia medido

**Correção.** A primeira medição desta etapa estava errada. Eu comparei a cor
crua com o fundo da página, mas não é assim que o app desenha um badge:
`toneStyles()` mistura a cor a 16% no fundo e escreve o texto a 62% misturado
com `--badge-ink`. Medido como o navegador realmente pinta, o guia está quase
todo correto:

| Token | Badge no claro | Badge no escuro |
|---|---|---|
| `--success` `#16A34A` | **6,01:1** | 7,21:1 |
| `--error` `#DC2626` | **7,44:1** | 5,71:1 |
| `--brand` `#8338EC` | 8,22:1 | 5,65:1 |

O número de 3,07:1 que relatei para o verde não existia. Só um token ficava
mesmo abaixo do mínimo.

**O que foi ajustado**, sempre pelo mínimo e mantendo matiz e saturação do guia:

| Token | Guia | Agora | Antes → depois |
|---|---|---|---|
| `--warning` (claro) | `#F59E0B` | `#E09009` | 4,27 → **5,15:1** |
| `--text-faint` (claro) | `#8C86A0` | `#6F6985` | 3,24 → **4,84:1** |
| `--text-faint` (escuro) | `#7F779B` | `#8780A1` | 4,31 → **4,84:1** |
| `--brand-hover` (escuro) | `#A06BF2` | `#A877F3` | 4,34 → **4,87:1** |

`--success` e `--error` ficaram **exatamente** como o guia pede.

**Token novo: `--info`.** A §2 diz "Info: roxo" e não dá o hex. Sem ele, os
estados azuis (proposta enviada, contrato gerado, negócio frio) teriam de virar
o mesmo roxo de outro estado da mesma lista, e dois status ficariam idênticos.
`--info` é o mesmo matiz da marca num passo diferente: `#5411B1` no claro,
`#B181F3` no escuro.

**Resultado medido no navegador:** os 8 tokens semânticos, nos 2 temas,
**16 de 16 passam em 4,5:1**.

### 1b. Cores fora da paleta — todas eliminadas

Eram 79 hex soltos. Hoje são **zero fora da paleta**.

A regra que apareceu durante o trabalho, e que vale daqui em diante:

- **Tabela de consulta por status** (status, aprovação, financeiro, contrato,
  proposta, saúde, feriado, agenda, temperatura do CRM) → pode usar token
  (`hsl(var(--success))`), e passa a acompanhar o tema sozinha. Foram 44 trocas.
- **Cor gravada no banco ou que vai para um `<input type="color">`** (cor de
  identidade do cliente, cor de coluna do quadro) → **tem de continuar hex de
  verdade**. Um token ali faria o seletor cair para preto e poderia gravar
  `#000000` por cima da cor do cliente. Essas foram para o hex do guia.

Cheguei a trocar as cores de cliente do `seed.ts` por tokens e **desfiz** ao
descobrir esse seletor.

`CLIENT_COLORS` foi realinhada: as cinco primeiras são as do DESIGN.md
(`#8338EC`, `#FB5607`, `#16A34A`, `#F59E0B`, `#DC2626`) e as outras cinco
completam a escala na mesma família (saturação 84%, claridade 49%), porque cor
de cliente é escala categórica e o guia só tem cinco matizes.

O verde que estava na tela era `#22c55e`, que não existe no guia. Agora é
`#16A34A`.

### 2. O filtro truncado que o próprio guia cita

A §6 diz "nunca truncar o texto principal" e dá como exemplo "Ativos e…". Esse
texto truncado existe de verdade na tela de clientes. É conserto de componente,
Etapa 3.

### 3. Ainda pendentes do DESIGN.md

- 29 gradientes, 21 brilhos e 15 usos de vidro no painel (etapas 3 e 4).
- 73 `rounded-full` a conferir um a um (etapas 3 e 4).
- 151 cores de paleta do Tailwind (`text-amber-600`…) a trocar por tokens.
- ~~79 hex nos arquivos de regra~~ — **feito**, ver 1b acima.
- Aviso de ambiente de teste ainda é pílula amarela chamativa (Etapa 3).
- Largura do menu em 288px, onde o guia pede 232px — **aparência, então vale**;
  o agrupamento é que está dispensado.

## Como foi verificado

- **24 tokens conferidos no navegador**, nos dois temas: todos batem o hex do
  DESIGN.md exatamente. (Com arredondamento inteiro de HSL o roxo saía
  `#8236EC`; passou a ter uma casa decimal e agora é `#8338EC`.)
- **Seletor de tema**: as três opções aparecem, "Sistema" vem marcada, escolher
  Escuro grava `dark`, e ao recarregar o `data-theme` já está certo **antes do
  React montar** — sem piscar. Voltar para Sistema grava `system` e resolve
  conforme o sistema operacional.
- **Página de apresentação intocada**: sem `calendar-route`, fundo preto, raio
  de 12px, tokens de brilho e gradiente presentes.
- **64 telas** (16 rotas × 2 temas × computador e celular): **0 erros de
  JavaScript, 0 vazamentos laterais**.
- **Seletor de cor do cliente**: abre com `#8338ec` e 10 amostras em hex
  válido — a prova de que nenhum token vazou para um campo que não aceita.
- **8 tokens semânticos × 2 temas**: 16 de 16 passam em 4,5:1, medidos a partir
  do valor que o próprio navegador resolveu.
- **749 testes passando**, `tsc` e `eslint` limpos, `vite build` ok.


---

## Nota do usuário depois da Etapa 2: "a estética ainda segue o mesmo padrão"

Observação correta, e medida. A Etapa 2 **não podia** mudar a aparência, por
dois motivos:

**1. A paleta antiga já era quase a nova.** Distância de cor entre o antes e o
depois (escala de 0 a 441):

| Token | Antes | Agora | Distância |
|---|---|---|---|
| fundo | `#F9F9FB` | `#F7F6FB` | 4 |
| texto | `#1C1C22` | `#17131F` | 11 |
| card | `#FFFFFF` | `#FFFFFF` | 0 |
| roxo | `#831FE0` | `#8338EC` | 28 |
| borda | `#DFDFE2` | `#E6E3F0` | 16 |

O projeto já era roxo sobre quase-branco. Trocar os tokens foi acerto de
precisão, não mudança de identidade.

**2. O skill da Etapa 2 proíbe tocar em componente e tela** — e é exatamente
aí que mora a aparência:

| O que define o visual | Quantidade | Etapa |
|---|---|---|
| Tamanhos de texto soltos (`text-[13px]`) | **284** | 3 e 4 |
| Classes de cor do Tailwind nos componentes | **151** | 3 e 4 |
| `rounded-xl` de 12px (guia pede 10 e 6) | **91** | 3 |
| `rounded-full` (guia: nada de pílula em tudo) | **73** | 3 |
| `shadow-*` (guia: borda fina, não sombra) | 5 | 3 |
| Gradientes no painel | 2 | 3 e 4 |
| Classes `ds-h1`, `ds-body`… criadas na Etapa 2 | **0 em uso** | 3 e 4 |

As oito classes de tipografia existem e **nenhuma está aplicada**. A escala da
§3 (24/32, 18/26, 14/22) é provavelmente a mudança mais visível de todas, e ela
só entra quando os componentes forem tocados.

**Sugestão do próprio DESIGN.md (§11):** antes de aplicar no sistema todo,
refazer **uma** tela — ele sugere "Todos os clientes" — e comparar com a atual.


---

# Amostra — tela "Todos os clientes"

Feita a pedido do usuário, seguindo a sugestão da §11 do próprio DESIGN.md:
refazer **uma** tela e comparar antes de aplicar no sistema todo.

**Um único arquivo alterado:** `src/calendar-app/pages/DashboardPage.tsx`
(+31 −20). Nenhum componente compartilhado foi tocado, de propósito, para as
outras 24 telas ficarem exatamente como estavam e a comparação ser limpa.

## O que o guia pedia e agora está medido na tela

| Regra | Onde | Medido |
|---|---|---|
| §3 H1: 24/32, Outfit 600 | "Clientes" | **24px / 32px / 600 / Outfit** |
| §3 Display: 32/40 | números 3, 2, 12, 3 | **32px / 40px**, `tabular-nums` |
| §3 H3: 15/22, Inter 600 | nome do cliente | **15px / 22px / 600 / Inter** |
| §4 raio de 10px em card | cards de cliente e de número | **10px** |
| §4 borda fina, sem sombra | idem | `box-shadow: none` |
| §6 barra de cliente fina (3px) | topo do card | **3px** (era 6px) |
| §6 filtro não trunca "Ativos e…" | filtro de situação | **168px, não truncado** |
| §6 um botão primário por área | área principal | **1** ("Novo cliente") |

O filtro truncado era o exemplo literal da §6 do guia, e estava acontecendo
de verdade nesta tela.

## Mudanças que se veem

- **Hierarquia:** os números passaram de 24px para 32px e os rótulos para a
  escala de rótulo. O título virou 24px Outfit em vez de 24–30px em negrito.
- **Menos bolha:** cards de 16px para 10px de raio, avatares de 12px para 6px,
  botões de 6px.
- **Menos roxo:** "Abrir calendário" deixou de ser botão primário em cada card.
  Com três clientes eram quatro botões roxos na tela; agora é um.
- **§6, cards não todos iguais:** o cliente **fixado** passa a ocupar o dobro da
  largura. Com nenhum fixado a grade parece igual — fixe um cliente para ver.

## O que NÃO foi tocado nesta amostra

Tudo que mora em componente compartilhado, porque mudaria as outras telas:

- Largura do menu lateral (288px, guia pede 232px)
- Aviso de ambiente de teste (pílula âmbar, guia pede faixa discreta)
- Estilo base de `Button`, `Input`, `Select`, `Badge` em `src/components/ui/`
- As 150 classes de cor do Tailwind nas outras telas

Isso é o `/ds-3-componentes` (base) e o `/ds-4-telas` (as outras 24).
