# Como conferir as Etapas 4 a 9 na tela

27/12/2026 · **nada foi para produção**

As seis etapas que faltavam, de uma vez. Este documento é o roteiro para
conferir cada uma com as próprias mãos.

---

## Em uma frase

Apareceu uma tela nova, **Configurações**, onde mora tudo que muda a estrutura
do sistema — e as telas do dia a dia ficaram só com o uso.

---

# Parte 1 — o cadastro único, terminado

## Etapa 4 · O aviso de que a ficha mudou

**Primeiro, uma correção.** No documento da Etapa 3 eu escrevi que "contrato
assinado ainda acompanha a ficha" e que a Etapa 4 iria congelá-lo. Fui conferir
o código e **estava errado**: o contrato já grava o texto pronto, com as
variáveis resolvidas, no instante em que é gerado. Corrigir a ficha amanhã
**nunca alterou contrato nenhum**.

O que faltava era mais simples e mais útil: **saber** que os dois passaram a
discordar.

**Como conferir:**
1. Gere um contrato para a Aurora Café.
2. Vá na ficha dela e **mude o CNPJ**.
3. Volte em Comercial → Contratos. O contrato ganhou uma etiqueta azul:
   **"a ficha mudou"**. Passe o mouse: ela diz os dois valores.
4. Abra o contrato. Em cima aparece:
   *"A ficha do cliente mudou depois que este contrato foi gerado. CNPJ/CPF: o
   contrato diz X, a ficha diz Y."*
5. **O texto do contrato continua o mesmo.** É isso que tem de acontecer.

A comparação é por significado: `11.222.333/0001-81` e `11222333000181` não
geram aviso, nem `AURORA CAFE` contra `Aurora Café`.

## Etapa 5 · A ficha da sua agência

Até aqui o sistema **não guardava nada sobre a Digital Click**. Todo contrato
pedia o nome e o CNPJ de novo.

**Como conferir:**
1. **Configurações → Agência**. Preencha razão social, CNPJ, cidade, quem
   assina, dados bancários. Salve.
2. Crie um **contrato novo**. A parte **Contratada** já vem com o nome e o
   CNPJ da agência.
3. No texto do contrato, use as variáveis novas:

| Variável | O que traz |
|---|---|
| `{{agencia.nome}}` · `{{agencia.documento}}` | agora vêm da ficha, não do que você digitar |
| `{{agencia.assinante}}` · `{{agencia.cargo}}` | quem assina pela agência |
| `{{agencia.cidade}}` · `{{agencia.endereco}}` | para o fecho do contrato |
| `{{agencia.banco}}` · `{{agencia.pix}}` | onde receber |
| `{{agencia.email}}` · `{{agencia.telefone}}` | contato |

O CNPJ se formata sozinho ao sair do campo, e um CNPJ pela metade é recusado —
pela tela **e pelo banco**.

---

# Parte 2 — configuração separada da visualização

## Etapa 6 · As etapas do funil viraram dados

Até aqui as 11 etapas do funil estavam **escritas dentro do código**. Não havia
tabela: renomear uma etapa exigia mexer no programa e publicar de novo.

Agora elas moram no banco, **com os mesmos nomes e os mesmos identificadores** —
por isso nenhum negócio ficou órfão.

## Etapa 7 · "Configurar funil de vendas"

**Como conferir — e esta é a prova que importa:**

1. Abra o **CRM** e repare na coluna **Diagnóstico**.
2. Vá em **Configurações → Funil de vendas**. Renomeie "Diagnóstico" para
   "Reunião de diagnóstico". **Não salve.**
3. Volte ao **CRM**: ainda diz **Diagnóstico**. Nada mudou.
4. Volte à configuração, faça de novo e clique em **Salvar funil**.
5. Agora sim o CRM mostra **Reunião de diagnóstico**.

**A exclusão com negócios dentro:**

1. Na configuração, clique na lixeira de uma etapa que diga "1 negócio(s) nesta
   etapa".
2. Aparece: *"Para onde vão os negócios de 'Proposta'? Esta etapa tem 1
   negócio(s). Nenhum é apagado: escolha a etapa que vai recebê-los."*
3. **O botão de confirmar fica bloqueado** até você escolher o destino.
4. Escolha, confirme, salve. O negócio está na etapa nova. Nenhum sumiu.

Uma etapa **vazia** sai direto, sem perguntar — não há o que mover.

**Outras travas:** trocar de funil com alterações pendentes pede confirmação;
o funil não pode ficar sem nenhuma etapa; não pode haver duas etapas de ganho
no mesmo funil (o banco também recusa).

## Etapa 8 · O mesmo padrão nas outras áreas

Quatro painéis de configuração viviam **no meio das telas de uso**. Saíram:

| Onde estava | Onde está agora |
|---|---|
| Colunas do quadro, no quadro do cliente | Configurações → Quadro dos clientes |
| Automações, no quadro do cliente | Configurações → Quadro dos clientes |
| Datas marcadas, na Agenda | Configurações → Agenda |
| Configuração de reservas, na Agenda | Configurações → Agenda |

No lugar deles ficou **um botão** que leva direto à aba certa: "Configurar
colunas e automações" e "Configurar datas marcadas e reservas".

## Etapa 9 · Campos personalizados, e a ligação à ficha

**Configurações → Campos.** Crie campos próprios para a ficha do cliente, para
o negócio do CRM ou para o projeto, escolhendo o tipo: texto, texto longo,
número, data, seleção, sim/não.

**A parte que mais importa — "ligar à ficha":**

1. Crie um campo chamado "CNPJ (da ficha)".
2. No seletor **Ligar à ficha**, escolha **CNPJ / CPF**.
3. Repare: o tipo **trava em Texto**, o "Obrigatório" desliga, e aparece
   *"espelha CNPJ / CPF — não guarda valor próprio"*.
4. Salve. Abra a ficha de um cliente: o campo aparece **preenchido e em cinza**,
   com o aviso *"Vem da ficha do cliente. Para mudar, edite a ficha — aqui vale
   para todas as telas."*

É assim que um campo novo não vira um segundo lugar para o mesmo dado. Dois
campos ligados à mesma informação são recusados: *"Uma informação, um campo."*

Um campo **livre** (sem ligação) guarda valor próprio por registro, e excluí-lo
avisa quantos registros perdem valor antes de confirmar.

---

## O que eu testei, e o que isso mostrou

### No banco de verdade

| Conferência | Resultado |
|---|---|
| Instalação limpa | **46 tabelas, 49 regras de acesso**, sem erro |
| Instalação rodada duas vezes | Sem erro — idempotente |
| As 11 etapas semeadas | 4 em Prospecção, 7 em Oportunidade, com os ids antigos |
| Negócios apontando para etapa existente | **Os 3, todos ok** — nenhum órfão |
| **As 3 migrações sobre um banco com dados** | clientes, negócios, contatos e posts com impressão digital **idêntica** |
| A única diferença | `agency_settings` foi de 0 para 1 linha — é a ficha vazia que a tela precisa |
| Backup com a estrutura nova | 46 tabelas, 49 regras, restaurado num banco vazio |

### As 12 travas do banco

9 recusas e 3 aceitações, todas como deviam:

| Tentativa | Banco |
|---|---|
| CNPJ da agência com 3 dígitos | **Recusou** |
| CNPJ com 14 e pontuação | Aceitou |
| E-mail da agência mal formado | **Recusou** |
| Segunda etapa de "ganho" no mesmo funil | **Recusou** |
| Etapa de ganho em **outro** funil | Aceitou |
| Etapa só com espaços no nome | **Recusou** |
| Chance de fechar em 140% | **Recusou** |
| Campo ligado à ficha sendo de seleção | **Recusou** |
| Campo de seleção sem nenhuma opção | **Recusou** |
| Campo ligado, texto, sem opções | Aceitou |
| Dois valores do mesmo campo no mesmo registro | **Recusou** |
| Escopo inventado | **Recusou** |

### Na tela

| Conferência | Resultado |
|---|---|
| Renomear etapa **sem salvar** | CRM **inalterado** |
| Renomear etapa **e salvar** | CRM atualizado |
| Excluir etapa com negócio | Pergunta o destino; botão **bloqueado** sem resposta |
| Depois de mover e salvar | **3 negócios antes, 3 depois** — nenhum perdido |
| Ficha da agência → contrato novo | Nome e CNPJ já preenchidos |
| Variáveis `{{agencia.*}}` | Todas resolveram, nenhum "falta preencher" |
| Campo ligado na ficha do cliente | Mostrou `12.345.678/0001-90`, **somente leitura** |
| Botões de configuração nas telas de uso | **Saíram**; ficou o botão que leva a Configurações |
| **40 telas** (20 rotas × desktop e celular) | **Zero** erros de JavaScript, **zero** vazamentos laterais |
| Testes automatizados | **749 passando** (+18) |

---

## O que ainda depende de você

Antes de aplicar no banco real, **faça o backup**
(`scripts/backup/fazer-backup.sh`). Depois cole no SQL Editor do Supabase, na
ordem:

1. `supabase/migrations/022_ficha_da_agencia.sql`
2. `supabase/migrations/023_etapas_do_funil.sql`
3. `supabase/migrations/024_campos_personalizados.sql`

As três só acrescentam. Nenhuma apaga, move ou reescreve o que já existe —
provado acima com a impressão digital antes e depois.

Mas tudo isto dá para conferir **sem tocar no banco real**, no link de testes.
