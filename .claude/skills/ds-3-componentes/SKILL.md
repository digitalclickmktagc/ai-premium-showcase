---
name: ds-3-componentes
description: Etapa 3 da migração: atualizar os componentes base (botões, inputs, cards, tabelas, badges, menus, modais, barra lateral) para o design system.
disable-model-invocation: true
---

# Etapa 3: Componentes base

## Regras que valem sempre
- Escopo: só aparência. Este trabalho mexe apenas no visual (cores, fontes, espaço, layout, estilos). Não refatore código, não mude lógica, estrutura, bibliotecas, nomes ou padrões de código do projeto. Siga o estilo de código que já existe.
- Fonte da verdade: o arquivo DESIGN.md. Use `./DESIGN.md` se existir no projeto; senão `~/.claude/design/DESIGN.md`. Leia inteiro antes de agir.
- Faça SOMENTE esta etapa. Não adiante trabalho das etapas seguintes, mesmo que pareça fácil.
- Não mude funcionalidades, rotas, dados, banco de dados nem autenticação. Se algo exigir isso, pare e pergunte.
- Textos da interface em português do Brasil.
- Controle de progresso: o arquivo `DESIGN_PROGRESS.md` na raiz do projeto. Crie se não existir. Ao terminar, marque a etapa como concluída, anote o que foi feito e o que ficou pendente.
- Ao final, faça um commit pequeno da etapa (se o projeto usa git), resuma em poucas linhas e PARE. Diga qual é o próximo comando e espere o usuário aprovar.

## Pré-requisito
Etapas 1 e 2 concluídas em `DESIGN_PROGRESS.md`.

## O que fazer
Atualize, um grupo por vez, seguindo a seção 6 do DESIGN.md: botões, inputs e selects, cards, tabelas e listas, badges e status, dropdowns e filtros (sem texto truncado), menus, modais e painéis laterais, estados vazios e a barra lateral condensada em 5 grupos.
- Troque cores, raios e espaços soltos por tokens.
- Mantenha as props e os nomes públicos dos componentes, para as telas continuarem funcionando.
- Um único botão primário por área.

## Não faça
Não redesenhe telas inteiras nesta etapa.

## Entrega
Lista dos componentes atualizados e dos que ficaram pendentes. Próximo comando: `/ds-4-telas`.
