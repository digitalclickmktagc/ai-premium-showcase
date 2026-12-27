---
name: ds-1-diagnostico
description: Etapa 1 da migração para o design system: diagnóstico do projeto, sem alterar código.
disable-model-invocation: true
---

# Etapa 1: Diagnóstico (não altere código)

## Regras que valem sempre
- Escopo: só aparência. Este trabalho mexe apenas no visual (cores, fontes, espaço, layout, estilos). Não refatore código, não mude lógica, estrutura, bibliotecas, nomes ou padrões de código do projeto. Siga o estilo de código que já existe.
- Fonte da verdade: o arquivo DESIGN.md. Use `./DESIGN.md` se existir no projeto; senão `~/.claude/design/DESIGN.md`. Leia inteiro antes de agir.
- Faça SOMENTE esta etapa. Não adiante trabalho das etapas seguintes, mesmo que pareça fácil.
- Não mude funcionalidades, rotas, dados, banco de dados nem autenticação. Se algo exigir isso, pare e pergunte.
- Textos da interface em português do Brasil.
- Controle de progresso: o arquivo `DESIGN_PROGRESS.md` na raiz do projeto. Crie se não existir. Ao terminar, marque a etapa como concluída, anote o que foi feito e o que ficou pendente.
- Ao final, faça um commit pequeno da etapa (se o projeto usa git), resuma em poucas linhas e PARE. Diga qual é o próximo comando e espere o usuário aprovar.

## O que fazer
1. Leia o DESIGN.md.
2. Descubra como o projeto está estilizado: framework, Tailwind ou CSS, biblioteca de componentes, como o tema escuro funciona, fontes carregadas.
3. Procure cores, raios e tamanhos escritos direto no código (hex, rgb, valores soltos). Conte quantos e em quais arquivos.
4. Liste as telas e os componentes reutilizáveis existentes.
5. Escreva em `DESIGN_PROGRESS.md`: o mapa do projeto, o plano de menor risco para as etapas 2 a 5 e os riscos que encontrou.

## Entrega
Resumo curto do diagnóstico. Nenhuma linha de código do projeto deve ter mudado. Próximo comando: `/ds-2-fundacao`.
