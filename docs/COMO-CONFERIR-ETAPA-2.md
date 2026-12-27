# Como conferir a Etapa 2 na tela

27/12/2026 · Tela de conferência de conflitos · **nada foi para produção**

---

## O que mudou, em uma frase

Existe uma tela nova, **Conferência**, no menu lateral em "Ferramentas". Ela
mostra, cliente por cliente, o que o CRM já sabe e a ficha não — e **nada é
gravado até você revisar e clicar em aplicar**.

---

## Conferir em 3 minutos

1. Entre no sistema e clique em **Conferência**, no menu lateral.
2. Você vê o cliente **Aurora Café** com três linhas e um contato:

| Linha | O que aparece | Por quê |
|---|---|---|
| **CNPJ / CPF** | etiqueta cinza "falta na ficha", opção do CRM **já marcada** | a ficha está vazia e o CRM tem um valor só: é o caso óbvio |
| **Cidade** | fundo âmbar, "valores diferentes — escolha", **nada marcado** | a ficha diz Campinas e o CRM diz São Paulo; quem decide é você |
| **Telefone** | "falta na ficha", já marcado | mesma lógica do CNPJ |
| **Contato Joana Ribeiro** | caixa **desmarcada** | contato nenhum vem marcado; você escolhe o que trazer |

3. Repare no topo: **"1 decisão ainda sem resposta"** e o botão **Aplicar
   escolhas desabilitado**. Ele só libera quando nenhuma divergência estiver em
   aberto.
4. Clique em **Campinas** ou em **São Paulo** na linha Cidade. O botão libera.
5. Marque o contato **Joana Ribeiro**. O resumo no topo muda sozinho:
   "vai mudar 3 campo(s) e importar 1 contato(s)".
6. Clique em **Aplicar escolhas**. Aparece uma confirmação dizendo exatamente
   quantos campos e contatos mudam. **Clique em Cancelar**: nada acontece.
7. Clique de novo e confirme. Aparece um **relatório** do que foi feito, e a
   tela passa a dizer **"Nada a conferir"**.
8. Vá em **Todos os clientes → Aurora Café → Editar**: o CNPJ, o telefone, a
   cidade escolhida e a contato Joana estão lá.
9. Vá no **CRM** e abra o negócio "Aurora Café — renovação anual": ele continua
   **exatamente como estava**. A conferência lê o CRM, nunca o altera.

---

## As regras que esta tela segue

- **Comparação é por significado, não por caracteres.** `12.345.678/0001-90` e
  `12345678000190` são o mesmo CNPJ. `Padaria do João` e `PADARIA DO JOAO` são
  o mesmo nome. `(11) 99999-8888` e `11999998888` são o mesmo telefone. Marcar
  isso como conflito enterraria os conflitos de verdade.
- **Campo vazio é lacuna, não conflito.** Lacuna vem pré-selecionada; conflito
  de verdade vem sem nada marcado e **trava o botão de salvar**.
- **O nome do negócio nunca vira nome do cliente.** No CRM existem dois campos:
  o rótulo do negócio ("Aurora Café — renovação anual") e a empresa ("Aurora
  Café"). Só a **empresa** é comparada. Foi a dúvida 1, decidida assim.
- **O CRM discordando dele mesmo também exige decisão.** Se dois negócios do
  mesmo cliente têm CNPJs diferentes, os dois aparecem como opção e nenhum vem
  marcado.
- **Contato já na ficha não reaparece.** Ele é reconhecido pelo e-mail, pelo
  telefone ou pelo nome — porque as pessoas redigitam a mesma pessoa com um dos
  três faltando.
- **Prospecto fica de fora.** Negócio sem cliente ligado não tem ficha para onde
  levar o dado, e inventar uma criaria cliente que você não pediu. A tela diz
  quantos ficaram de fora.
- **Importar contato não rouba o principal.** Se o cliente já tem um contato
  principal escolhido por você, o importado entra como comum.

---

## O que esta etapa **não** faz ainda

- **O preenchimento automático continua não acontecendo.** O dado agora está no
  lugar certo, mas proposta e contrato só vão buscá-lo na **Etapa 3**.
- **O CRM não é alterado.** Nem agora, nem depois. Ele continua sendo onde a
  negociação vive; a ficha passa a ser onde o cadastro vive.
- **Propostas e contratos já emitidos não mudam.** Esta tela só escreve em dois
  lugares: a ficha do cliente e a lista de contatos dela.
- **O campo "E-mail de contato" da ficha continua existindo** e continua sendo
  o destino do código de aprovação. Ele não foi mexido.

---

## O que eu testei, e o que isso mostrou

| Conferência | Resultado |
|---|---|
| CNPJ com e sem pontuação | Reconhecidos como **iguais** |
| Nome com caixa e acento diferentes | Reconhecidos como **iguais** |
| Telefone formatado e cru | Reconhecidos como **iguais** |
| Espaço a mais no meio do texto | Não vira divergência |
| Ficha vazia, um valor no CRM | Vira lacuna **pré-selecionada** |
| Ficha e CRM diferentes | Vira divergência **sem nada marcado** |
| Dois negócios com CNPJs diferentes | As duas opções aparecem, nenhuma marcada |
| Rótulo do negócio | **Nunca** entra como nome do cliente |
| Contato já na ficha por e-mail, telefone ou nome | Não reaparece |
| Mesmo contato em dois negócios | Aparece uma vez só |
| Contato sem telefone e sem e-mail | Ignorado: a ficha não aceitaria |
| Negócio sem cliente | Contado e avisado, nunca conciliado |
| Botão aplicar com decisão em aberto | **Bloqueado** |
| Cancelar na confirmação | **Nada muda** — conferido nos dados, não só na tela |
| Aplicar | Ficha recebeu cidade, CNPJ, telefone e a contato como principal |
| O CRM depois de aplicar | **Idêntico**: cidade, CNPJ e contatos intactos |
| Testes automatizados | **708 passando** (24 novos) |
| Erros de JavaScript | **Nenhum** |
| Celular (390 px) e tablet (768 px) | Sem vazamento lateral |

Uma correção que fiz durante o trabalho: escrevi um teste afirmando que
telefone igual não geraria conflito nenhum, e ele falhou. O teste é que estava
errado — o telefone realmente batia, mas o **contato** daquele negócio ainda
faltava na ficha, e a tela estava certa em oferecê-lo. Corrigi o teste, não o
código.

---

## Sobre os dados de demonstração

Para esta tela ter o que mostrar, acrescentei ao modo demonstração um negócio
"Aurora Café — renovação anual" ligado ao cliente, com CNPJ e um contato que a
ficha não tem, e dei à ficha da Aurora a cidade "Campinas" enquanto o negócio
diz "São Paulo". É de propósito: sem um caso real de divergência, a tela
apareceria vazia e não daria para conferir que ela funciona.
