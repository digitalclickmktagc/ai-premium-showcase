# Cadastro único e configuração separada — o que encontrei e o que proponho

23/12/2026 · Levantamento e plano.
**24/12/2026 — aprovado:** o titular respondeu "segue com sua leitura" às sete
dúvidas, então valem as leituras registradas na Parte 1 e na Parte 2. **Todas as 9 etapas estão feitas.** Veja `COMO-CONFERIR-ETAPA-1.md`,
`COMO-CONFERIR-ETAPA-2.md`, `COMO-CONFERIR-ETAPA-3.md` e
`COMO-CONFERIR-ETAPAS-4-A-9.md`.

---

# Parte 0 — O que eu encontrei

## Como o sistema guarda dados hoje

São **42 tabelas** no banco. O aplicativo fala com elas por uma camada única
(`DataService`), que tem duas versões: o banco de verdade (Supabase) e um modo
local para demonstração. Isso é bom para nós: **mexo em um lugar só e as duas
versões acompanham.**

Existe um detalhe de desempenho que já te relatei e que **vale ouro para este
trabalho**: ao abrir, o aplicativo baixa tudo de uma vez e guarda na memória. Ou
seja, quando uma tela precisa do dado de um cliente, **ele já está ali** — não
precisa de nova consulta. Isso faz "preencher automaticamente" ficar barato de
construir.

## O que eu descobri sobre os campos repetidos

A causa real de você redigitar não é falta de automação. É mais simples:
**esses campos não têm onde morar.**

- A ficha do cliente (`clients`) guarda: nome, @ da rede, e-mail, cor, segmento,
  situação e desde quando é atendido. **Não guarda CNPJ/CPF, telefone nem
  endereço.**
- A ficha da sua agência (`agency_settings`) guarda **uma única coisa**: os pesos
  do cálculo de saúde do cliente. **Nada sobre a agência** — nem nome, nem CNPJ,
  nem endereço, nem dados bancários.

Então o CNPJ do cliente só existe dentro de um negócio do CRM ou de uma
proposta, e **os seus próprios dados são digitados inteiros em cada contrato**.

Hoje existe **um único** preenchimento automático no sistema todo: ao criar um
contrato, o nome do contratante vem do cliente (`ContractEditor.tsx:122`). Só
isso. É o embrião do que você está pedindo.

## O que eu descobri sobre funis e colunas

Aqui a notícia é mista, e preciso ser direto:

**As colunas do quadro de posts já são configuráveis** — existe tabela
(`board_stage`), com nome, cor, categoria e ordem, por calendário.

**O funil de vendas não é.** As etapas ("A abordar", "Abordado", "Respondeu",
"Qualificado", "Novo", "Contato feito", "Diagnóstico", "Proposta", "Negociação",
"Ganho", "Perdido") estão **escritas dentro do código**, numa função chamada
`defaultStages()`, usada em três telas. **Não existe tabela, não existe
salvamento, e não existe tela de configuração.** Hoje você não consegue
renomear, criar, reordenar nem excluir uma etapa do funil de vendas.

Ou seja: para o funil de vendas, "separar a configuração da visualização" não é
reorganizar botões — **a configuração precisa ser criada do zero**, junto com a
tabela que guarda as etapas.

**Onde a configuração está misturada com o uso** (que é o que você quer separar):
são quatro painéis sanfonados dentro das próprias telas — colunas do quadro
(`StagesPanel`), automações (`AutomationPanel`), datas marcadas
(`MarkedDatesPanel`) e reservas (`BookingSettings`).

**Uma boa notícia para os tipos de campo:** o sistema de formulários **já tem**
nove tipos prontos e testados — texto, texto longo, estrelas, nota de 0 a 10,
sim/não, lista, múltipla escolha, escala e data. Dá para reaproveitar isso
inteiro na configuração, em vez de inventar outro.

---

# Parte 1 — Os campos que pretendo unificar

## ✅ Mesmo significado, sem dúvida

| A informação | Onde você digita hoje | Fonte única |
|---|---|---|
| **Nome / razão social do cliente** | ficha do cliente, campo "empresa" do CRM, "nome do lead" da proposta, "parte" do contrato | ficha do cliente |
| **CNPJ / CPF do cliente** | campo "documento" do CRM, "documento de quem decidiu" na proposta, "parte" do contrato | **campo novo** na ficha do cliente |
| **E-mail do cliente** | ficha do cliente, contato do CRM, parte do contrato | contato principal da ficha |
| **Telefone do cliente** | só dentro do contato do CRM | **campo novo** na ficha do cliente |
| **Segmento** | ficha do cliente **e** CRM (dois campos, mesmo sentido) | ficha do cliente |
| **Cidade** | só no CRM | **campo novo** na ficha do cliente |
| **Seus dados (a contratada)** | digitados por extenso em cada contrato | **ficha nova da agência** |

## ✅ Duvidosos — DECIDIDOS em 24/12/2026

> Todos os seis foram aprovados conforme a minha leitura. O texto abaixo fica
> como registro do que foi decidido e por quê.

Estes têm nome parecido mas talvez não sejam a mesma coisa. Cada leitura abaixo
é agora a regra que o código segue.

**1. "Nome do negócio" × "Empresa" × "Nome do cliente"**
No CRM existem dois campos: o *nome do negócio* (um rótulo seu, tipo "Padaria —
pacote anual") e a *empresa*. **Minha leitura:** "empresa" é a mesma coisa que o
nome do cliente e deve ser unificada; o *nome do negócio* é rótulo seu e **não**
deve. Concorda?

**2. "Quem decidiu" na proposta**
A proposta guarda o nome e o documento de quem aceitou. **Minha leitura:** isso
não é cópia do cadastro, é **prova de quem assinou** naquele dia. Deve vir
*preenchido* a partir do contato principal, mas **ficar gravado por conta
própria** — se a pessoa trocar de cargo depois, a proposta antiga não pode mudar
de assinante. Concorda?

**3. "Documento" no financeiro — ARMADILHA**
Existe um campo chamado `document` em lançamentos financeiros. Ele tem o **mesmo
nome** do CNPJ do CRM, mas fica ao lado de "forma de pagamento" e serve para
**número de nota fiscal ou boleto**. **Minha leitura: NÃO unificar.** Se eu
unificasse, seu número de nota viraria CNPJ. Confirma que é número de documento
fiscal?

**4. Quem reserva um horário**
A página pública de reservas pede nome e e-mail de quem agenda. **Minha
leitura:** essa pessoa pode não ser cliente nenhum — não unificar, mas oferecer
um botão "esta pessoa é o cliente X" quando você reconhecer. Concorda?

**5. Quem responde o formulário de briefing**
Mesma situação. **Minha leitura:** não unificar, só oferecer a ligação.

**6. Contatos: um ou vários?**
Hoje o CRM guarda **vários** contatos por negócio (com cargo, telefone, e-mail,
origem e base legal da LGPD) e a ficha do cliente guarda **um** e-mail só.
**Minha leitura:** a ficha do cliente passa a ter a lista de contatos, com um
marcado como principal, e o e-mail solto some. **Esta é a mudança mais profunda
da Parte 1** — me diga se pode.

---

# Parte 2 — Onde o histórico NÃO pode mudar

Você pediu para eu avisar. **Existem travas de verdade no banco**, não só
promessas na tela:

| Registro | O que já está travado hoje |
|---|---|
| **Contrato assinado** | O texto não muda depois da primeira assinatura, e o contrato não pode ser apagado |
| **Proposta aceita** | Não pode ser alterada de jeito nenhum |
| **Lançamento liquidado** | O valor não muda e não pode ser apagado |
| **Histórico do CRM** | Só aceita inclusão; não dá para editar nem apagar |
| **Chamadas de IA e entregas de webhook** | Só inclusão |

**Aqui está o ponto mais importante deste documento.** Os seus dois pedidos se
contradizem num ponto específico, e eu preciso te mostrar onde:

> Você pediu: "cada informação salva num único lugar, as telas só puxam dali".
> Você também pediu: "registros históricos não devem mudar quando o cadastro for
> atualizado".

Para um contrato assinado, esses dois pedidos são **incompatíveis**: se o
contrato "puxar" o CNPJ da ficha e você corrigir o CNPJ amanhã, o contrato
assinado passa a dizer outra coisa do que foi assinado. Isso não é um detalhe
técnico — **é um problema jurídico**, e as travas do banco já impediriam.

**Minha proposta, e é a única que atende os dois:**

- **Enquanto é rascunho** (proposta não enviada, contrato não assinado): o campo
  **puxa da ficha**, sempre atualizado. É o seu "preenche sozinho".
- **No momento de enviar ou assinar**: o sistema **tira uma fotografia** dos
  dados e grava junto do documento. Dali em diante aquele documento conta a
  verdade daquele dia, e nenhuma correção posterior o altera.
- **Na tela**, quando a fotografia e a ficha divergirem, aparece um aviso
  discreto: "este contrato foi assinado com o CNPJ X; a ficha hoje tem Y".

**Onde isso se aplica:** contratos assinados, propostas enviadas e aceitas,
lançamentos liquidados e o histórico do CRM. **Onde não se aplica** (puxa sempre
da ficha, atualizado): CRM, dossiê, projetos, agenda, pauta, calendário e
financeiro em aberto.

---

# Parte 3 — O que muda no banco

Três migrações novas, sem apagar nada do que existe:

**`021_ficha_do_cliente.sql`**
- Acrescenta à ficha do cliente: `document` (CNPJ/CPF), `phone`, `city`,
  `address`, `notes`.
- Cria `client_contact` — a lista de contatos do cliente, com cargo, telefone,
  e-mail, qual é o principal, e origem/data/base legal para a LGPD (copiando o
  que o CRM já faz certo).
- **Não apaga** `clients.email` nem os contatos do CRM. Eles continuam lá,
  preenchidos, enquanto a gente confere.

**`022_ficha_da_agencia.sql`**
- Acrescenta a `agency_settings`: nome, CNPJ, endereço, telefone, e-mail, site e
  dados bancários — os seus dados, digitados uma vez.

**`023_campos_personalizados.sql`**
- Cria `field_definition` (os campos que você criar no futuro, com tipo e com a
  ligação opcional a uma informação da ficha) e `field_value`.
- Cria `crm_stage` — as etapas do funil de vendas viram dados, com nome, ordem,
  fase, probabilidade e se exige proposta. **É isso que torna a configuração do
  funil possível.**

**Sobre a cópia dos dados:** nenhuma migração sobrescreve nada. Elas só criam
espaço. A mudança dos dados antigos é um passo à parte, com relatório na tela
antes de gravar (próxima seção).

---

# Parte 4 — Os conflitos, antes de qualquer gravação

Você pediu: *"se já houver dados diferentes para o mesmo cliente, não
sobrescreva nada: me mostre os conflitos"*. Combinado, e vai funcionar assim:

Vou fazer uma **tela de conferência** que roda antes da unificação e mostra, por
cliente, cada divergência lado a lado:

```
Padaria do João
  CNPJ    ficha: (vazio)            CRM: 12.345.678/0001-90   → [usar o do CRM]
  E-mail  ficha: joao@padaria.com   CRM: contato@padaria.com  → [escolher]
  Cidade  ficha: (vazio)            CRM: Campinas             → [usar o do CRM]
```

Nada é gravado até você decidir cada linha. Campo vazio na ficha e preenchido no
CRM vem pré-selecionado (é o caso óbvio); **onde os dois estão preenchidos e são
diferentes, fica sem escolha até você marcar.**

---

# Parte 5 — O plano, etapa por etapa

Você pediu uma de cada vez, com teste no fim de cada uma. É assim:

| Etapa | O que faço | Como você confere | Tamanho |
|---|---|---|---|
| **0** ✅ | Backup dos dados antes de qualquer migração | Te mando o arquivo e o resultado da restauração de teste | 1 h |
| **1** ✅ | Ficha do cliente completa (CNPJ, telefone, cidade, endereço, contatos) | Abre um cliente: os campos novos estão lá e salvam | 1 dia |
| **2** ✅ | Tela de conferência de conflitos + unificação | Você revisa as divergências e decide cada uma | 1 dia |
| **3** ✅ | Preenchimento automático no contrato; ficha visível no CRM | Novo contrato para um cliente: nome e CNPJ já vêm preenchidos | 1–2 dias |
| **4** ✅ | Aviso de divergência (o contrato já congelava o texto sozinho) | Gera um contrato, muda o CNPJ da ficha, vê a etiqueta "a ficha mudou" | 1 dia |
| **5** ✅ | Ficha da sua agência | Digita seus dados uma vez; o contrato seguinte já vem com eles | meio dia |
| **6** ✅ | Etapas do funil viram dados (tabela `crm_stage`) | Nada muda na tela ainda — é a fundação | 1 dia |
| **7** ✅ | "Configurar funil de vendas": aba própria, Salvar/Cancelar, aviso ao sair, e pergunta para onde mover os negócios ao excluir uma etapa | Renomeia, reordena, cria e exclui etapa | 2 dias |
| **8** ✅ | Mesmo padrão nas outras quatro áreas (colunas do quadro, automações, datas marcadas, reservas) | Cada tela fica só com o uso; configurar abre em aba separada | 2 dias |
| **9** ✅ | Campos personalizados que você cria, com tipo e ligação à ficha | Cria um campo, liga ao CNPJ, vê preencher sozinho | 2 dias |

**Total: cerca de 12 a 14 dias de trabalho.** As Etapas 1 a 5 resolvem o
"preencher uma vez" e já dão o alívio que você descreveu. As 6 a 9 resolvem a
configuração.

---

# Onde estamos

**As 9 etapas estão feitas**, em 27/12/2026.

As Etapas 4 a 9 entregaram: o aviso de divergência entre contrato e ficha (o
contrato já congelava o texto — era o aviso que faltava); a ficha da agência,
que não existia; as etapas do funil saindo do código para o banco; a tela
**Configurações**, com Salvar e Cancelar; os quatro painéis de configuração
saindo das telas de uso; e os campos personalizados, que podem ser **ligados**
a uma informação da ficha em vez de guardar uma cópia dela.

**Etapas 0 a 3: feitas** antes.

A Etapa 3, em 27/12/2026, ligou o contrato à ficha: o contratante nasce com
nome, CNPJ e e-mail, e três variáveis novas (`cliente.telefone`,
`cliente.cidade`, `cliente.endereco`) passaram a existir. No CRM a ficha é
**mostrada, não copiada** — copiá-la para dentro do negócio criaria o mesmo
valor em dois registros, que é o que o pedido proíbe. A tela pública de aceite
da proposta **continua pedindo o documento a quem aceita**: preenchê-la
mostraria o CNPJ do cliente a qualquer pessoa com o link.

A Etapa 2, em 27/12/2026, entregou a tela **Conferência**: o que o CRM sabe de
cada cliente, lado a lado com a ficha, com lacuna pré-selecionada, divergência
travando o salvamento até você decidir, e confirmação antes de gravar. O CRM
não é alterado — conferido nos dados depois de aplicar, não só na tela.

**Etapa 1: feita** em 24/12/2026. A ficha do cliente agora guarda
CNPJ/CPF, telefone, cidade, endereço, observações e a lista de contatos, com as
travas dentro do próprio banco. Nenhum dado antigo foi movido ou apagado — a
migração 021 só cria espaço, e isso foi medido, não suposto.

**Nada mais pendente neste plano.** O que fica de fora, por decisão registrada:
a tela pública de aceite da proposta continua pedindo o documento a quem
aceita, e o negócio do CRM mostra a ficha sem copiá-la.

Tudo continua no ramo de testes. Nada vai para produção sem você validar.
