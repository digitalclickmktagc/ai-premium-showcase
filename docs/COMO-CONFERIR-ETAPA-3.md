# Como conferir a Etapa 3 na tela

27/12/2026 · Preenchimento automático a partir da ficha · **nada foi para produção**

---

## O que mudou, em uma frase

O **contrato** passa a nascer preenchido com o nome, o CNPJ e o e-mail do
cliente, buscados na ficha — e o **CRM** passa a mostrar a ficha ao lado, sem
copiá-la para dentro do negócio.

---

## Conferir em 4 minutos

### 1. O contrato que já vem preenchido

1. Vá em **Conferência** e aplique as escolhas (só na primeira vez — é o que
   põe o CNPJ e o contato na ficha da Aurora).
2. Vá em **Comercial → Contratos → Novo contrato**.
3. No campo **Cliente**, escolha **Aurora Café**.
4. Repare, logo acima das partes:
   *"O contratante veio da ficha de Aurora Café. Pode editar aqui — a ficha não muda."*
5. Na linha **Contratante**, o **Nome** e o **CPF / CNPJ** já estão preenchidos.
   Você não digitou nenhum dos dois.

### 2. A prova de que ele não sobrescreve

1. Abra outro **Novo contrato**.
2. **Antes** de escolher o cliente, digite um CNPJ qualquer no Contratante —
   por exemplo `99.999.999/0001-99`.
3. Agora escolha **Aurora Café** no campo Cliente.
4. O CNPJ que você digitou **continua lá**. O nome, que estava vazio, foi
   preenchido. A regra é: preenche o vazio, nunca por cima.

### 3. As variáveis novas do modelo de contrato

No **Texto do contrato**, além das que já existiam, agora funcionam:

| Variável | De onde vem |
|---|---|
| `{{cliente.telefone}}` | telefone da ficha, ou o do contato principal |
| `{{cliente.cidade}}` | cidade da ficha |
| `{{cliente.endereco}}` | endereço da ficha |

E as antigas passaram a buscar na ficha primeiro:
`{{cliente.documento}}` e `{{cliente.email}}` não dependem mais só do que foi
digitado nas partes.

Para testar: escreva `{{cliente.telefone}}` no texto. Se a ficha tiver
telefone, ele aparece no contrato. Se não tiver, o aviso vermelho embaixo diz
**"Falta preencher: cliente.telefone"** — o sistema não inventa valor.

### 4. O CRM mostrando a ficha, sem copiar

1. Vá no **CRM** e abra o negócio **Aurora Café — renovação anual**.
2. Na aba **Dados**, no topo, aparece uma faixa cinza:
   *"Ficha de Aurora Café · 12.345.678/0001-90 · (11) 98888-7777 · joana@auroracafe.com.br · São Paulo"*
3. Abaixo dela: *"O cadastro vive na ficha. O que estiver aqui embaixo é o que
   este negócio guardou, e a tela Conferência mostra onde os dois discordam."*
4. Os campos do negócio **não** foram alterados.

---

## Uma mudança de rumo que fiz no meio, e por quê

Eu tinha começado copiando a ficha para dentro do negócio do CRM: campo vazio
no negócio era preenchido com o valor da ficha. Funcionava — mas contraria uma
instrução sua, textual:

> "Cada informação deve ser salva em um único lugar, e as telas apenas puxam
> dali. **Não copie o mesmo valor para vários registros.**"

Se o negócio salvasse o CNPJ vindo da ficha, o mesmo CNPJ passaria a existir em
dois lugares — e, pior, pareceria que *o CRM* sabe aquilo, quando quem sabia era
a ficha. A tela Conferência passaria a comparar a ficha com uma cópia dela
mesma.

Então desfiz e troquei por **mostrar sem copiar**. A linha que separa os dois
casos é esta:

- **Documento** (contrato, e depois proposta) **é preenchido.** Um contrato
  precisa carregar o texto dentro dele — é o que vai ser assinado, e na Etapa 4
  vai ser congelado. Não é cópia de cadastro, é documento.
- **Registro** (o negócio do CRM) **não é preenchido.** Ele é a *fonte* da
  Conferência, não o destino. Copiar a ficha para dentro dele inverteria o
  caminho.

---

## O que **não** fiz, de propósito

**A proposta pública continua pedindo nome e CNPJ a quem aceita.** A tela de
aceite é aberta pelo cliente, por um link com código. Se eu preenchesse ali o
CNPJ guardado na ficha, **qualquer pessoa com o link veria o documento do seu
cliente** sem precisar saber nada. Hoje ela digita quem é — o que é mais seguro
e, do ponto de vista jurídico, é melhor prova de quem aceitou. Deixei como está.

Isto muda a dúvida 2, que você aprovou com a minha leitura. Quando escrevi
aquela leitura eu supunha que *você* preenchia esse campo; lendo o código, quem
preenche é o cliente, numa página pública. A decisão de fundo — "é prova, não é
cópia" — continua valendo; o preenchimento é que não cabe.

**O dossiê não mudou.** Fui conferir e ele não tem nenhum campo de identidade:
não pede nome, CNPJ nem telefone. Não havia o que preencher.

**O editor de proposta não mudou.** Ele já aponta para o cliente por referência
e lê o nome da ficha. O único campo de nome que ele tem é para quem *ainda não
é cliente* — e esse, por definição, não tem ficha.

---

## O que esta etapa **não** faz ainda

- ~~Contrato já assinado ainda acompanha a ficha.~~ **Correção (Etapa 4):** eu
  escrevi isto e estava errado. Fui conferir o código e o contrato **já grava o
  texto pronto** no momento em que é gerado, com as variáveis resolvidas. Editar
  a ficha depois **não altera contrato nenhum**. O que faltava era só o aviso de
  que os dois passaram a discordar, e isso a Etapa 4 acrescentou.
- **A ficha da sua agência continua não existindo.** O `{{agencia.documento}}`
  ainda sai do que você digitar na parte Contratada, contrato a contrato. É a
  Etapa 5.

---

## O que eu testei, e o que isso mostrou

| Conferência | Resultado |
|---|---|
| Contrato novo com cliente escolhido | Nome e CNPJ **preenchidos da ficha**, sem digitar |
| Aviso de origem na tela | "O contratante veio da ficha de Aurora Café" |
| CNPJ digitado à mão, depois troca de cliente | **Continua `99.999.999/0001-99`** — não sobrescreveu |
| Campo vazio na mesma troca | Preenchido |
| `{{cliente.documento}}`, `{{cliente.email}}`, `{{cliente.telefone}}`, `{{cliente.cidade}}` | Todas resolveram pela ficha |
| `{{cliente.endereco}}` com ficha sem endereço | Avisou **"Falta preencher: cliente.endereco"**, não inventou |
| Ficha sem CNPJ nem telefone | A faixa do CRM mostra só o que existe |
| Negócio do CRM depois de abrir | **Campos intactos** — a ficha é mostrada, não copiada |
| Telefone na faixa | Formatado, `(11) 98888-7777` |
| Testes automatizados | **731 passando** (23 novos) |
| Erros de JavaScript | **Nenhum** |
| Celular (390 px) | Sem vazamento lateral |

Uma observação sobre o e-mail: quando o cliente tem contato principal, o
`{{cliente.email}}` usa o e-mail dele. Quando não tem, usa o "E-mail de contato"
da ficha — que continua sendo o destino do código de aprovação e **não foi
mexido**.
