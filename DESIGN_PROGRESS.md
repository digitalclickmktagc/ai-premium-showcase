# Progresso da migração para o design system

Controle das etapas `/ds-1-diagnostico` a `/ds-5-revisao`.
Fonte da verdade: `DESIGN.md` na raiz.

| Etapa | Estado | Quando |
|---|---|---|
| 1 · Diagnóstico | ✅ concluída | 27/12/2026 |
| 2 · Fundação (tokens, fontes, tema) | ⬜ a fazer | — |
| 3 · Componentes base | ⬜ a fazer | — |
| 4 · Telas | ⬜ a fazer | — |
| 5 · Revisão final | ⬜ a fazer | — |

**Próximo comando:** `/ds-2-fundacao`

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
