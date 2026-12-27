---
name: ds-4-telas
description: Etapa 4 da migração: aplicar o design system nas telas, começando por uma tela piloto com capturas nos dois temas.
disable-model-invocation: true
---

# Etapa 4: Telas

## Regras que valem sempre
- Escopo: só aparência. Este trabalho mexe apenas no visual (cores, fontes, espaço, layout, estilos). Não refatore código, não mude lógica, estrutura, bibliotecas, nomes ou padrões de código do projeto. Siga o estilo de código que já existe.
- Fonte da verdade: o arquivo DESIGN.md. Use `./DESIGN.md` se existir no projeto; senão `~/.claude/design/DESIGN.md`. Leia inteiro antes de agir.
- Faça SOMENTE esta etapa. Não adiante trabalho das etapas seguintes, mesmo que pareça fácil.
- Não mude funcionalidades, rotas, dados, banco de dados nem autenticação. Se algo exigir isso, pare e pergunte.
- Textos da interface em português do Brasil.
- Controle de progresso: o arquivo `DESIGN_PROGRESS.md` na raiz do projeto. Crie se não existir. Ao terminar, marque a etapa como concluída, anote o que foi feito e o que ficou pendente.
- Ao final, faça um commit pequeno da etapa (se o projeto usa git), resuma em poucas linhas e PARE. Diga qual é o próximo comando e espere o usuário aprovar.

## Pré-requisito
Etapas 1 a 3 concluídas em `DESIGN_PROGRESS.md`.

## Como funciona
Esta etapa roda várias vezes, uma tela por vez.
1. Se `DESIGN_PROGRESS.md` ainda não registra a tela piloto como aprovada, faça SOMENTE a tela "Todos os clientes". Tire capturas de antes e depois, nos temas claro e escuro, e mostre ao usuário. Pare e espere aprovação.
2. Depois da aprovação do usuário, anote no progresso que o piloto foi aprovado. A cada nova execução, refaça a próxima tela da lista que estiver no progresso (crie a lista de telas na primeira vez, a partir do diagnóstico).
3. Em cada tela: varie o tamanho dos cards conforme a importância, confira hierarquia, filtros sem truncar, estados vazios e a seção 8 (o que evitar).

## Entrega
Tela feita, capturas e a lista do que falta. Diga: rode `/ds-4-telas` de novo para a próxima, ou `/ds-5-revisao` quando todas estiverem prontas.
