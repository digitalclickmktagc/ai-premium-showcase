# Roteiro de conferência — 10 minutos

27/12/2026 · Tudo que foi construído, numa volta só

**Link:** https://claude.ai/artifact/4N33yyoepMnoNELnuVmqRR
**Entrar com:** `admin@digitalclick.com` / `nexa2026` (já vem preenchido)

> **Atenção, e é uma correção do que eu disse antes:** este link é **público**.
> Eu afirmei que era privado e estava errado. Qualquer pessoa com o endereço
> abre. É uma demonstração com clientes inventados (Aurora Café, Lumina Studio,
> Vitta Fit) e **não tem nenhum dado real seu nem acesso ao seu banco** — mas
> mostra como seu sistema é por dentro. Eu não consigo trocar isso daqui; você
> muda na própria página do artefato, no claude.ai.

> **Se a tela parecer a de antes, ou vier em branco:** atualize forçado
> (Ctrl+Shift+R, ou Cmd+Shift+R no Mac). O navegador guarda a versão anterior.

> **Os endereços têm `#`.** Esta hospedagem só aceita rotas depois do `#`, por
> isso o painel fica em `.../#/app` e as Configurações em
> `.../#/app/configuracoes`. Navegando pelo menu lateral isso é automático.

---

## 1 · Conferência (2 min) — Etapa 2

**Menu lateral → Conferência.**

- [ ] A **Aurora Café** aparece com três linhas e um contato.
- [ ] **CNPJ** e **Telefone**: etiqueta cinza "falta na ficha", opção do CRM
      **já marcada**.
- [ ] **Cidade**: fundo âmbar, "valores diferentes — escolha", **nada marcado**.
- [ ] No topo: "1 decisão ainda sem resposta" e **o botão Aplicar desabilitado**.
- [ ] Clique em **São Paulo**. O botão libera.
- [ ] Marque o contato **Joana Ribeiro**.
- [ ] **Aplicar escolhas** → aparece a confirmação → clique em **Cancelar**.
      Nada mudou.
- [ ] Aplique de novo e confirme. Sai um relatório, e a tela passa a dizer
      "Nada a conferir".

## 2 · A ficha do cliente (1 min) — Etapa 1

**Todos os clientes → Aurora Café → Editar.**

- [ ] CNPJ, telefone, cidade, endereço e observações internas estão lá.
- [ ] A contato **Joana Ribeiro** está na lista, marcada como principal.
- [ ] Digite um CNPJ sem pontos e saia do campo: ele se formata sozinho.

## 3 · Ficha da agência (1 min) — Etapa 5

**Configurações → Agência.**

- [ ] Preencha razão social, CNPJ, cidade, quem assina. **Salvar ficha.**
- [ ] O CNPJ se formata ao sair do campo; um CNPJ pela metade é recusado.

## 4 · O contrato que se preenche sozinho (2 min) — Etapas 3 e 5

**Comercial → Contratos → Novo contrato.**

- [ ] Escolha **Aurora Café** no campo Cliente.
- [ ] Acima das partes: *"O contratante veio da ficha de Aurora Café."*
- [ ] **Contratante** já tem nome e CNPJ. **Contratada** já tem os da agência.
      Você não digitou nada disso.
- [ ] No texto, escreva `{{cliente.telefone}}` e `{{agencia.assinante}}`:
      aparecem preenchidos embaixo.
- [ ] Escreva `{{cliente.endereco}}` com a ficha sem endereço: em vermelho,
      **"Falta preencher: cliente.endereco"**. O sistema não inventa.

**A prova de que não sobrescreve:**

- [ ] Abra outro contrato novo. **Antes** de escolher o cliente, digite
      `99.999.999/0001-99` no CNPJ do Contratante.
- [ ] Agora escolha Aurora Café. **O que você digitou continua lá.**

## 5 · O aviso de que a ficha mudou (1 min) — Etapa 4

- [ ] Gere o contrato (botão **Gerar contrato**).
- [ ] Vá na ficha da Aurora e **mude o CNPJ**.
- [ ] Volte em Comercial → Contratos: etiqueta azul **"a ficha mudou"**.
- [ ] Abra o contrato: ele diz os dois valores — e **o texto não mudou**.

## 6 · Configurar o funil (2 min) — Etapas 6 e 7

- [ ] No **CRM**, repare na coluna **Diagnóstico**.
- [ ] **Configurações → Funil de vendas.** Renomeie para "Reunião de
      diagnóstico". **Não salve.**
- [ ] Volte ao CRM: **continua Diagnóstico**. Nada mudou.
- [ ] Volte, renomeie e clique em **Salvar funil**. Agora o CRM mudou.
- [ ] Clique na lixeira de uma etapa que diga "1 negócio(s) nesta etapa":
      ele pergunta para onde vão, e **o botão fica bloqueado** até escolher.
- [ ] Escolha, confirme, salve. O negócio está na etapa nova — nenhum sumiu.

## 7 · Configuração fora das telas de uso (30 s) — Etapa 8

- [ ] **Agenda**: não há mais painel de configuração no meio. Há um botão
      **"Configurar datas marcadas e reservas"**.
- [ ] **Quadro de um cliente**: botão **"Configurar colunas e automações"**.

## 8 · Campos personalizados (2 min) — Etapa 9

**Configurações → Campos.**

- [ ] **Novo campo** → "Porte da empresa" → tipo **Seleção** → opções
      `Pequena | Média | Grande`.
- [ ] **Novo campo** → "CNPJ (da ficha)" → em **Ligar à ficha**, escolha
      **CNPJ / CPF**.
- [ ] Repare: o tipo **trava em Texto** e aparece *"espelha CNPJ / CPF — não
      guarda valor próprio"*.
- [ ] **Salvar campos.**
- [ ] Abra a ficha da Aurora: os dois campos estão lá. O "CNPJ (da ficha)" vem
      **preenchido e em cinza**, com o aviso de que vem da ficha.

---

## Se algo não bater

Me diga **qual item da lista** e o que apareceu na tela. É mais rápido do que
descrever por cima, e eu consigo reproduzir exatamente o mesmo passo aqui.

## O que este link **não** testa

- O **Supabase**: a demonstração roda inteira no seu navegador, sem banco. Para
  valer no banco real, falta aplicar as migrações `021` a `024`, **depois do
  backup**.
- O **assistente de IA**: precisa de chave da Anthropic, que não existe aqui.
- O **envio de e-mail** do código de aprovação.
