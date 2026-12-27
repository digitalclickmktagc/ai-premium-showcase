---
name: ds-5-revisao
description: Etapa 5 da migração: revisão final com o checklist do design system e correção do que sobrou.
disable-model-invocation: true
---

# Etapa 5: Revisão final

## Regras que valem sempre
- Escopo: só aparência. Este trabalho mexe apenas no visual (cores, fontes, espaço, layout, estilos). Não refatore código, não mude lógica, estrutura, bibliotecas, nomes ou padrões de código do projeto. Siga o estilo de código que já existe.
- Fonte da verdade: o arquivo DESIGN.md. Use `./DESIGN.md` se existir no projeto; senão `~/.claude/design/DESIGN.md`. Leia inteiro antes de agir.
- Faça SOMENTE esta etapa. Não adiante trabalho das etapas seguintes, mesmo que pareça fácil.
- Não mude funcionalidades, rotas, dados, banco de dados nem autenticação. Se algo exigir isso, pare e pergunte.
- Textos da interface em português do Brasil.
- Controle de progresso: o arquivo `DESIGN_PROGRESS.md` na raiz do projeto. Crie se não existir. Ao terminar, marque a etapa como concluída, anote o que foi feito e o que ficou pendente.
- Ao final, faça um commit pequeno da etapa (se o projeto usa git), resuma em poucas linhas e PARE. Diga qual é o próximo comando e espere o usuário aprovar.

## Pré-requisito
Etapas 1 a 4 concluídas, com todas as telas migradas.

## O que fazer
1. Procure no código por cores, raios e tamanhos escritos direto (hex, rgb, px soltos) e troque por tokens.
2. Passe o checklist da seção 10 do DESIGN.md em cada tela, nos dois temas.
3. Verifique contraste mínimo de 4.5:1, foco visível por teclado, textos truncados e uso excessivo de laranja.
4. Procure qualquer item da seção 8 (gradientes, glow, emojis como ícone, cards todos iguais, etc.).
5. Corrija o que for pequeno. O que for grande, liste em `DESIGN_PROGRESS.md` e pergunte.

## Entrega
Relatório curto: o que foi corrigido, o que sobrou e se a migração está concluída.
