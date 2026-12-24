# Como conferir a Etapa 1 na tela

24/12/2026 · Ficha do cliente completa · **nada foi para produção**

---

## O que mudou, em uma frase

A ficha do cliente passou a guardar **CNPJ/CPF, telefone, cidade, endereço,
observações internas e a lista de contatos**. Antes, nada disso tinha onde
morar — por isso você redigitava tudo em cada proposta e em cada contrato.

---

## Conferir em 2 minutos

1. Entre no sistema e fique na tela **Clientes** (a primeira).
2. Em qualquer cliente, clique em **Editar**.
3. A ficha agora tem, logo abaixo do @:
   - **CNPJ / CPF** — digite só os números, `11222333000181`, e clique fora.
     Ele se formata sozinho: `11.222.333/0001-81`.
   - **Telefone** — digite `11999998888` e clique fora: `(11) 99999-8888`.
   - **Cidade** e **Endereço**.
4. Mais abaixo, **Observações internas** (só a agência vê, nunca o cliente).
5. No fim da ficha, a seção **Contatos**:
   - Clique em **Adicionar**, preencha nome, cargo e e-mail ou telefone.
   - **Salvar contato**. Ele aparece na lista marcado como **principal** —
     o primeiro contato de um cliente sempre vira o principal.
   - Adicione um segundo contato e clique na **estrela** dele: o principal
     muda, e o anterior deixa de ser. Só pode haver um por cliente.
   - A **lixeira** pede confirmação antes de remover.
6. Clique em **Salvar**, feche e reabra a ficha: tudo continua lá.

## O que deve dar errado (de propósito)

Vale testar, porque é aqui que se vê se a trava funciona:

| O que fazer | O que deve acontecer |
|---|---|
| Digitar um CNPJ com 5 dígitos e salvar | Avisa: "CNPJ precisa de 14 dígitos e CPF de 11" |
| Adicionar contato só com o nome | Avisa: "Informe ao menos um telefone ou e-mail" |
| Adicionar contato sem nome | Avisa: "Informe o nome do contato" |

Essas três recusas **também existem dentro do banco de dados**, não só na tela.
É de propósito: validação que mora só na tela, qualquer coisa contorna.

---

## O que esta etapa **não** faz ainda

Para não haver surpresa:

- **O preenchimento automático ainda não acontece.** O CNPJ fica guardado na
  ficha, mas a proposta e o contrato só vão buscá-lo na **Etapa 3**. Esta etapa
  construiu o lugar onde o dado mora.
- **Nenhum dado antigo foi movido.** Os contatos que estão hoje dentro do CRM
  continuam lá, intocados. A passagem é a **Etapa 2**, com uma tela de
  conferência onde você decide cada divergência antes de qualquer gravação.
- **O campo "E-mail de contato" continua existindo** e continua sendo o destino
  do código de aprovação. Se ele vai virar o e-mail do contato principal é
  decisão da Etapa 2, com os conflitos na sua frente.

---

## Antes de aplicar no banco de verdade

A migração é `supabase/migrations/021_ficha_do_cliente.sql`. Ela **só cria
espaço**: não copia, não move e não apaga nada. Mesmo assim, backup primeiro.

```bash
export SUPABASE_DB_URL="postgresql://postgres:SENHA@db.SEU-PROJETO.supabase.co:5432/postgres"
export BACKUP_SENHA="uma senha longa que só você tem"
bash scripts/backup/fazer-backup.sh
```

Depois, no Supabase, SQL Editor, cole o conteúdo de
`supabase/migrations/021_ficha_do_cliente.sql` e rode. Ou, num banco novo,
`supabase/instalacao-completa.sql`, que já inclui a 021.

---

## O que eu testei, e o que isso mostrou

| Conferência | Resultado |
|---|---|
| Migração aplicada sobre o banco cheio | 42 → 43 tabelas, 45 → 46 regras de acesso |
| Dados existentes depois da migração | **Impressão digital idêntica** — nada foi tocado |
| Contatos criados pela migração | **0** — a tabela nasce vazia, como prometido |
| Migração aplicada duas vezes | Sem erro na segunda (é idempotente) |
| CNPJ com 3 dígitos | Recusado pelo banco |
| CNPJ com 14 e CPF com 11 | Aceitos |
| Contato sem telefone e sem e-mail | Recusado pelo banco |
| Contato com e-mail torto | Recusado pelo banco |
| Segundo contato principal no mesmo cliente | Recusado pelo índice único |
| Visitante anônimo lendo `client_contact` | **Permissão negada** |
| Calendário público devolve contato? | **Não** — nem contato, nem CNPJ, nem telefone |
| Backup e restauração com a tabela nova | 43 tabelas, contatos **idênticos** na volta |
| Instalação do zero com a 021 | 43 tabelas, 46 regras, sem erro |
| Testes automatizados | **684 passando** (22 novos) |
| Erros de JavaScript na tela | **Nenhum** |
| Celular (390 px) e computador | Sem vazamento lateral |

Uma coisa que fui conferir e vale saber: `get_public_calendar` devolve uma
**lista fixa de campos**, não `select *`. Então acrescentar colunas à ficha do
cliente **não** faz nenhuma delas vazar para a visão do cliente — conferi na
prática, não só no código.
