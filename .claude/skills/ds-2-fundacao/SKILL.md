---
name: ds-2-fundacao
description: Etapa 2 da migração: tokens de cor, fontes Outfit e Inter e seletor de tema claro, escuro e sistema.
disable-model-invocation: true
---

# Etapa 2: Fundação (tokens, fontes, tema)

## Regras que valem sempre
- Escopo: só aparência. Este trabalho mexe apenas no visual (cores, fontes, espaço, layout, estilos). Não refatore código, não mude lógica, estrutura, bibliotecas, nomes ou padrões de código do projeto. Siga o estilo de código que já existe.
- Fonte da verdade: o arquivo DESIGN.md. Use `./DESIGN.md` se existir no projeto; senão `~/.claude/design/DESIGN.md`. Leia inteiro antes de agir.
- Faça SOMENTE esta etapa. Não adiante trabalho das etapas seguintes, mesmo que pareça fácil.
- Não mude funcionalidades, rotas, dados, banco de dados nem autenticação. Se algo exigir isso, pare e pergunte.
- Textos da interface em português do Brasil.
- Controle de progresso: o arquivo `DESIGN_PROGRESS.md` na raiz do projeto. Crie se não existir. Ao terminar, marque a etapa como concluída, anote o que foi feito e o que ficou pendente.
- Ao final, faça um commit pequeno da etapa (se o projeto usa git), resuma em poucas linhas e PARE. Diga qual é o próximo comando e espere o usuário aprovar.

## Pré-requisito
`DESIGN_PROGRESS.md` deve mostrar a etapa 1 concluída. Se não, pare e peça para rodar `/ds-1-diagnostico`.

## O que fazer
1. Crie os tokens da seção 2, 4 e 5 do DESIGN.md como variáveis CSS em `:root` (claro) e `[data-theme="dark"]` (escuro).
2. Ligue os tokens ao sistema de estilo atual (por exemplo, no tema do Tailwind), sem remover o que existe ainda.
3. Instale e configure as fontes: Outfit (títulos) e Inter (interface), com `display=swap`.
4. Implemente o seletor de tema com Claro, Escuro e Sistema, salvando a escolha e aplicando antes do primeiro render para não piscar.
5. Defina as classes ou utilitários de tipografia da escala da seção 3.

## Não faça
Não altere componentes nem telas nesta etapa.

## Entrega
Mostre como usar os tokens, confirme que o app abre normalmente nos dois temas. Próximo comando: `/ds-3-componentes`.
