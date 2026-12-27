# DESIGN.md — Orkestrya (Nexa)

Guia de design para o Claude Code. Leia este arquivo inteiro antes de gerar ou alterar qualquer tela, componente ou CSS. Em caso de dúvida, siga o que está aqui, não o que seria o "padrão".

## Escopo: só aparência
Este design system define APENAS o visual: cores, tipografia, espaçamento, raios, bordas, sombras, ícones, movimento, layout e textos de interface. Ele NÃO decide arquitetura, estrutura de pastas, stack, bibliotecas, nomes de funções, lógica, estado, rotas, banco de dados, autenticação, testes nem estilo de código. Nesses pontos, continue seguindo o padrão que o projeto já usa e as instruções normais do usuário. Se uma mudança visual exigir mexer em lógica, pare e pergunte antes. Em conflito entre este guia e o que o usuário pedir na conversa, vale o pedido do usuário.

## 1. Personalidade

Tech preciso, moderno, calmo. A interface parece uma ferramenta profissional de trabalho, não um template. Roxo é a identidade. Branco no tema claro, preto arroxeado no tema escuro. Laranja aparece só como toque raro de energia, inspirado na paleta de referência (roxo + laranja + grafite).

Três palavras-guia: **precisa, densa, elegante.**

## 2. Cores

Todas as cores vêm de variáveis CSS (tokens). Nunca escrever hex direto em componente.

### Marca
- Roxo (primário): `#8338EC`
- Roxo hover: `#7229D6` (claro) / `#A06BF2` (escuro)
- Roxo suave (fundos de destaque): `#F1E9FD` (claro) / `#2A1B4A` (escuro)
- Laranja (acento raro): `#FB5607`
- Laranja suave: `#FFEDE5` (claro) / `#3A1D10` (escuro)

### Neutros — tema claro
- `--bg`: `#FFFFFF`
- `--bg-subtle` (fundo da área de trabalho): `#F7F6FB`
- `--surface` (cards, painéis): `#FFFFFF`
- `--surface-hover`: `#F1EFF8`
- `--border`: `#E6E3F0`
- `--border-strong`: `#CFCAE0`
- `--text`: `#17131F`
- `--text-muted`: `#5E5873`
- `--text-faint`: `#8C86A0`

### Neutros — tema escuro (nunca preto puro)
- `--bg`: `#0E0B16`
- `--bg-subtle`: `#120F1D`
- `--surface`: `#17132A`
- `--surface-hover`: `#1E1936`
- `--border`: `#2A2445`
- `--border-strong`: `#3B3460`
- `--text`: `#F3F1FA`
- `--text-muted`: `#B1AAC9`
- `--text-faint`: `#7F779B`

### Semânticas (sempre com ícone ou texto, nunca só cor)
- Sucesso: `#16A34A` | Aviso: `#F59E0B` | Erro: `#DC2626` | Info: roxo.
- Cada uma com versão suave para fundo de badge (10–14% de opacidade).

### Regras de uso
- Roxo ocupa no máximo uns 10% da tela: botão principal, item ativo, links, foco, gráficos principais.
- Laranja ocupa no máximo uns 3%: um selo de "novo", um alerta de atenção, um destaque de gráfico. Nunca em botão primário, nunca em texto longo.
- Fundo da página nunca é preto puro nem roxo saturado. Superfícies são neutras com um tom levemente arroxeado.
- Texto sobre roxo é branco. Contraste mínimo 4.5:1 em todo texto.
- Proibido: gradiente roxo→rosa, brilho (glow) neon, sombras coloridas, cards translúcidos com blur (glassmorphism).

## 3. Tipografia

- **Títulos (h1–h3, números grandes, nome de tela):** Outfit, pesos 500 e 600.
- **Interface (corpo, menus, tabelas, botões, formulários):** Inter, pesos 400, 500 e 600.
- **Números em tabelas e métricas:** Inter com `font-variant-numeric: tabular-nums`.
- Carregar as duas fontes localmente ou via Google Fonts com `display=swap`. Nunca usar fonte do sistema como principal.

Escala (px / altura de linha):
- Display: 32 / 40 (Outfit 600) — só em páginas de abertura e números-chave
- H1: 24 / 32 (Outfit 600)
- H2: 18 / 26 (Outfit 500)
- H3: 15 / 22 (Inter 600)
- Corpo: 14 / 22 (Inter 400)
- Pequeno / legenda: 12 / 18 (Inter 400, `--text-muted`)
- Rótulo (label): 12 / 16 (Inter 500, sem caixa alta forçada)

Regras: no máximo 2 tamanhos de peso forte por tela. Texto de interface nunca abaixo de 12px. Evitar texto todo em caixa alta e espaçamento de letras exagerado.

## 4. Espaço, forma e profundidade

- Grade de espaçamento de 4px. Valores permitidos: 4, 8, 12, 16, 24, 32, 48, 64.
- Raios: 6px (inputs, botões, badges), 10px (cards, painéis), 14px (modais). Nada de 20px+ arredondando tudo.
- **Bordas finas em vez de sombras.** Borda de 1px `--border` define os cards. Sombra só em elementos flutuantes (menu, modal, tooltip), suave e neutra: `0 8px 24px rgba(14,11,22,.12)` no claro, `0 8px 24px rgba(0,0,0,.45)` no escuro.
- Largura máxima de conteúdo de leitura: 720px. Painéis de dados podem ocupar a tela toda.
- Ícones: um único conjunto de traço fino (Lucide), 16px na interface e 20px em destaque, `stroke-width` 1.5.

## 5. Movimento

- Transições de 120–180ms, `ease-out`. Apenas em cor, opacidade, borda e posição pequena.
- Nada de animações decorativas em loop, nada de "quicar", nada de entrada em cascata longa.
- Respeitar `prefers-reduced-motion`.
- Foco visível sempre: anel de 2px roxo com 2px de distância.

## 6. Componentes

**Botões.** Primário: fundo roxo, texto branco, altura 36px (40px em telas de toque). Secundário: fundo transparente, borda `--border-strong`. Terciário: só texto roxo. Perigoso: vermelho, só em ações destrutivas. Máximo de **um botão primário por área**. Rótulo com verbo claro ("Salvar calendário", não "OK").

**Cards.** Fundo `--surface`, borda 1px, raio 10px, padding 16 ou 24. Não repetir o mesmo card em grade infinita: variar tamanho conforme a importância (um card largo para o principal, menores para o secundário). Barra colorida no topo só como indicação de cliente e fina (3px).

**Tabelas e listas.** Cabeçalho em `--text-muted`, 12px, sem fundo forte. Linhas com 44px, separador de 1px, hover sutil. Alinhar números à direita. Ações da linha aparecem no hover ou em um menu "⋯".

**Formulários.** Rótulo acima do campo, 12px. Input com 36px, borda `--border-strong`, foco roxo. Ajuda em `--text-muted` abaixo. Erro em vermelho com ícone e frase explicando como corrigir.

**Filtros e dropdowns.** Nunca truncar o texto principal ("Ativos e…"). Largura mínima de 160px ou ajustar ao conteúdo. Quando houver filtro ativo, mostrar como chip removível.

**Badges e status.** Fundo suave + texto na cor semântica + ponto de 6px. Sem preenchimento sólido forte.

**Barra lateral.** Condensar em **no máximo 5 grupos**: Hoje, Clientes, Produção (pauta, ideias, projetos, agenda), Estratégia (dossiê, análise, formulários) e Negócio (CRM, comercial). Item ativo com fundo roxo suave e texto roxo. Grupos recolhíveis. Largura 232px, com versão só de ícones em 64px.

**Estados vazios.** Uma frase curta explicando o que vai aparecer ali, mais uma ação clara. Ilustração apenas linear, em roxo suave. Nunca emoji grande.

**Modais e painéis laterais.** Preferir painel lateral (480px) para edição de itens. Modal só para confirmação ou fluxo curto.

**Gráficos.** Série principal roxa, secundária em cinza-arroxeado, laranja só para o dado que precisa de atenção. Grade fina, sem 3D, sem legendas redundantes.

**Aviso de ambiente de testes.** Faixa discreta no rodapé, em `--bg-subtle`, texto 12px, sem cor de destaque.

## 7. Tema claro e escuro

- Três opções no seletor: Claro, Escuro, Sistema. Padrão: Sistema.
- Implementar com variáveis CSS em `:root` e `[data-theme="dark"]`. Nenhum componente conhece o tema, só os tokens.
- Salvar a escolha do usuário e aplicar antes do primeiro render para não piscar.
- Imagens e logos precisam de versão para os dois temas.

## 8. O que evitar (sinais de "feito por IA")

- Fundo preto puro com um único roxo berrante em tudo.
- Gradientes roxo→azul/rosa, brilhos, glow, sombras coloridas.
- Todos os cards iguais, com a mesma altura, em grade interminável.
- Emojis como ícones ou decoração de títulos.
- Títulos com mais de uma cor ou palavras destacadas em gradiente.
- Bordas muito arredondadas em tudo (pílulas por todo lado).
- Muitos textos centralizados, muito espaço vazio sem função.
- Rótulos genéricos ("Dashboard", "Overview", "Insights") sem dizer o que a pessoa faz ali.
- Texto de marketing dentro do aplicativo ("Potencialize seus resultados!"). Usar linguagem direta.

## 9. Escrita da interface

Português do Brasil, direto e curto. Verbos no imperativo nos botões. Sem exclamação em excesso. Mensagens de erro dizem o que houve e o que fazer. Datas no formato `13 out 2026`; números com separador brasileiro.

## 10. Checklist antes de entregar uma tela

1. Todas as cores e espaços vêm de tokens?
2. Funciona nos dois temas, sem texto ilegível?
3. Só existe um botão primário na área?
4. O laranja aparece em menos de 3% da tela (ou nem aparece)?
5. Nenhum texto está truncado nos filtros e menus?
6. Foco por teclado visível e contraste mínimo de 4.5:1?
7. A tela tem hierarquia clara: dá para saber em 2 segundos o que é mais importante?
8. Nenhum item da lista da seção 8 foi usado?

## 11. Como pedir telas ao Claude Code

Comece sempre com: "Leia o DESIGN.md e siga-o à risca." Depois descreva a tela e o que a pessoa precisa fazer nela. Para testar este guia, peça para refazer **uma** tela existente (sugestão: "Todos os clientes") e compare com a atual antes de aplicar no sistema todo.
