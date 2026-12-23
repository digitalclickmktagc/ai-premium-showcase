# Vale a pena? — avaliação dos 32 itens de segurança, criptografia e desempenho

Data: 23/12/2026 · Branch de testes `claude/benchmark-orkestrya-testes`

Conferi item por item **contra o código que existe hoje**, não contra a teoria.
Onde dava para medir, eu medi: subi um banco PostgreSQL 16 igual ao de produção,
carreguei **3 anos de operação de uma agência com 12 clientes** (22.500 linhas:
6.912 posts, 6.912 pautas, 4.320 linhas de extrato, 1.728 lançamentos, 220
negócios, 400 roteiros) e cronometrei.

**Resumo em uma frase:** dos 32 itens, **11 já estão prontos**, **6 valem muito a
pena**, **9 valem a pena mas só quando uma segunda pessoa tiver login**, e
**6 seriam esforço jogado fora** no tamanho de hoje — um deles aumentaria o
risco em vez de diminuir.

---

## O que fazer primeiro (nesta ordem)

| # | O que | Por quê | Esforço |
|---|---|---|---|
| 1 | **Backup do banco** — ✅ **feito em 23/12** | Não existia nenhum: o plano gratuito do Supabase não faz backup automático. Montado, com restauração testada de verdade. Falta só você guardar dois segredos no GitHub. Ver [`BACKUP-E-RESTAURACAO.md`](BACKUP-E-RESTAURACAO.md). | 10 min seus |
| 2 | **Parar de recarregar tudo a cada salvamento** | Medido: 17 MB baixados a cada clique que salva algo. | 1 dia |
| 3 | **Verificação em duas etapas no login** | Esse login tem contratos, financeiro e contatos de todos os clientes. | meio dia |
| 4 | **`.gitignore` para arquivos `.env`** | Hoje não tem. A próxima chave que alguém guardar localmente vai parar no GitHub. | 5 min |
| 5 | **Projeto de homologação no Supabase** | Para nenhuma mudança de banco estrear direto no dado real. | 1 h |
| 6 | **Carregar por mês em vez de tudo** | A tela da Agenda usa 242 kB e recebe 8,7 MB. | 2–3 dias |

---

## Segurança

### ✅ Já temos — não precisa fazer nada

**Bloqueio por tentativas de login (rate limiting).**
O Supabase já faz isso sozinho, de graça, em todos os planos: conta as
tentativas por endereço de internet e devolve erro 429 quando passa do limite
(documentação atualizada em 22/12/2026). Ainda dá para ligar um CAPTCHA no
painel se um dia precisar. E o código de aprovação do cliente tem o próprio
intervalo mínimo entre envios (`approval_code_cooldown_seconds`).
**Nada a construir.**

**Validação de entradas.**
Isso está melhor do que eu esperava. O banco tem **151 regras de validação**
(`CHECK`) — e elas funcionam mesmo: quando eu gerei os dados de teste, o banco
**recusou 8 inserções minhas** por status inválido, JSON do tipo errado e campo
obrigatório vazio. Validar no banco é o único lugar que ninguém consegue
contornar, nem por fora do aplicativo. Existe a biblioteca `zod` instalada mas
não usada; não faz falta — o banco já é o guardião.
**Nada urgente.** Só valeria `zod` nos formulários públicos, para a mensagem de
erro ficar mais bonita para o cliente.

**Isolamento entre clientes (a parte que importa hoje).**
Cada calendário de cliente só abre com o token dele, e a função
`get_public_calendar` monta a resposta campo a campo, deixando
`internal_notes` de fora de propósito. Isso está certo e testado.

### 🎯 Vale muito a pena

**Backup com restauração testada — este é o item mais urgente da lista.**
A documentação do Supabase (atualizada em 12/11/2026) diz, com todas as letras:
*"We automatically back up all Pro, Team, and Enterprise Plan projects on a
daily basis"* — ou seja, **o plano gratuito não está na lista**. Traduzindo: se
o projeto for apagado, corrompido ou suspenso, **não há de onde voltar**.

Dois caminhos:
- **De graça:** rodar `supabase db dump` uma vez por semana e guardar o arquivo
  em outro lugar (Google Drive serve). Dá para automatizar no mesmo GitHub
  Actions que já mantém o banco acordado.
- **Pago (US$ 25/mês):** plano Pro, que faz backup diário e guarda 7 dias.

Nos dois casos: **testar a restauração uma vez**. Backup que nunca foi restaurado
não é backup, é esperança.

**Autenticação com MFA (verificação em duas etapas).**
Não existe hoje. O Supabase suporta duas formas — aplicativo autenticador (TOTP)
e SMS — e não é recurso pago, mas o aplicativo precisa construir as telas
(`mfa.enroll`, `mfa.challenge`, `mfa.verify`). O sistema já tem até o campo de
6 dígitos pronto (`input-otp`), usado na aprovação do cliente.

Por que vale: esse único login abre contratos assinados, o financeiro inteiro e
os contatos de todos os clientes. Uma senha vazada basta.

**Cofre de segredos — meio pronto.**
A parte certa já está: a chave da Anthropic vai em `supabase secrets`, nunca no
código. A parte errada: **o `.gitignore` não tem nenhuma regra para `.env`**, e
os arquivos `.env` estão versionados no GitHub. Hoje eles só guardam a URL e a
chave *publicável* do Supabase (que é pública por desenho — ela viaja no próprio
site), então **não houve vazamento**. Mas é um acidente esperando acontecer: a
próxima chave que alguém colocar ali vai junto.

Conserto de 5 minutos: `.env*.local` no `.gitignore`. Para segredos que o próprio
banco precisa ler, o Supabase Vault é a ferramenta recomendada.

**Separação de ambientes — meio pronta.**
Existe `.env.test` (que roda tudo no navegador, sem backend — isolado de
verdade) e `.env.preview`. O que falta é um **segundo projeto Supabase, de
homologação**. Hoje qualquer mudança de banco estreia direto na produção. O
plano gratuito permite mais de um projeto.

**Conformidade com a LGPD — meio pronta.**
Já tem: cada contato guarda origem, data de coleta e base legal; existe lista de
bloqueio; e-mail, telefone e CPF/CNPJ são apagados antes de qualquer texto ir
para a IA; nota interna nunca chega ao cliente.

Falta: prazo de descarte escrito, um botão "apagar os dados desta pessoa", e um
aviso de privacidade nas páginas públicas. **É aí que mora o risco**, porque os
formulários e as reservas coletam dado de gente que não é sua cliente.

### ⏸️ Vale a pena — mas só quando uma segunda pessoa tiver login

Os três próximos itens respondem à mesma pergunta, e hoje a resposta é "não se
aplica": **o sistema tem um login só**.

**Isolamento por tenant.** Não existe coluna de inquilino em nenhuma das 42
tabelas, e isso está correto: é uma agência, não um sistema vendido para várias.
Todas as 31 regras de acesso dizem `para quem está logado, pode tudo`.

**Controle de permissões por perfil (RBAC).** Pela mesma razão: um login, acesso
total.

**Log de auditoria.** Parcial. Já existem registros que **não podem ser apagados
nem alterados** — histórico do CRM, chamadas de IA, execuções de automação,
entregas de webhook — e travas que impedem mexer em contrato assinado, proposta
enviada e lançamento liquidado. O que não existe é o "quem mudou o quê e
quando" geral.

**O gatilho dos três é o mesmo:** no dia em que você der login para um
funcionário ou freelancer, **ele enxerga tudo** — todos os clientes, o
financeiro inteiro, o CRM inteiro. Nesse dia, os três viram obrigatórios e
devem ser feitos juntos. Antes disso, são complexidade sem retorno.

---

## Criptografia

### ✅ Já temos

**Em trânsito (HTTPS/TLS).** Supabase e Vercel só falam HTTPS.
*Pequeno ajuste:* o `vercel.json` não declara cabeçalhos de segurança (CSP,
HSTS, X-Frame-Options). Vale 10 minutos.

**Em repouso (banco e backups).** A plataforma cuida disso. Nada a fazer.
(Com a ressalva do item de backup: no plano gratuito não há backup nenhum para
criptografar.)

**Hash de senhas.** O Supabase Auth guarda a senha com bcrypt; o aplicativo
nunca vê nem armazena senha.
*Pequeno ajuste:* o `.env.example` traz a senha de demonstração `nexa2026` em
texto puro. Vale só para o modo demonstração (sem backend), mas troque antes de
mostrar para alguém de fora.

**Gestão e rotação de chaves — quase pronta.**
Existem 5 portas públicas com token: calendário do cliente, página de reservas,
formulário de briefing, dossiê e proposta. **Duas já têm botão de trocar o
link** ("Gerar novo link (revoga o anterior)"): calendário e reservas.
**Faltam três:** formulário, dossiê e proposta. É a rotação de chave que importa
de verdade aqui — e é meia hora de trabalho.

### ⏸️ Baixa prioridade

**Mascaramento de dados na tela.** Já existe `mask_email` no fluxo de aprovação.
Mascarar o resto só faz sentido quando houver alguém com login parcial — mesmo
gatilho do RBAC.

### ❌ Não faça

**Criptografia de campos sensíveis.**
Esse é o único item da lista que eu recomendo **não fazer**, e não é opinião: a
própria documentação do Supabase (15/07/2026) diz que a extensão `pgsodium` está
*pending deprecation* e que eles **não recomendam** a Criptografia Transparente
de Coluna, por causa do *"high level of operational complexity and
misconfiguration risk"* — complexidade alta e risco de configurar errado.

Some-se a isso que o sistema não guarda cartão nem dado de saúde. Os campos
sensíveis são e-mail, telefone e CPF/CNPJ, que as regras de acesso já protegem e
que a camada da IA já apaga. Criptografar coluna aqui **aumentaria** o risco:
chave perdida, dado perdido, e nenhuma consulta funciona mais.

---

## Desempenho

Aqui estão os números medidos. **A conclusão principal é que o banco não é o
problema — o problema é o quanto o aplicativo baixa de uma vez.**

### O número que importa

Com 3 anos de dados de 12 clientes, o aplicativo baixa, **a cada abertura**:

| Tabela | Tamanho em JSON |
|---|---|
| posts | 8.724 kB |
| pauta | 4.642 kB |
| extrato bancário | 1.483 kB |
| lançamentos | 948 kB |
| histórico do CRM | 372 kB |
| roteiros, ideias, negócios, propostas… | ~750 kB |
| **Total** | **17 MB · 22.500 linhas · 39 consultas** |

E — esta é a parte que dói — **as mesmas 39 consultas rodam de novo a cada
salvamento**. Contei no código: **85 funções de gravação terminam com
`await refresh()`**, que recarrega o banco inteiro. Mudar o título de um post
baixa 17 MB.

Para comparar, o que cada tela **realmente usa**:

| Tela | Precisa | Recebe | Desperdício |
|---|---|---|---|
| Agenda (mês atual) | 192 posts · 242 kB | 6.912 posts · 8.724 kB | **36×** |
| Financeiro (competência) | 48 lançamentos | 1.728 | **36×** |
| Extrato (90 dias) | 380 linhas | 4.320 | **11×** |

### ✅ Já temos

**Índices.** São 43, nas colunas certas. Medido: `finance_entry` ordenado por
vencimento **usou o índice** `finance_entry_due_idx` e levou **0,5 ms**.
A versão "por tenant" não se aplica (não há tenant), mas a versão útil — índice
na coluna que a tela filtra — já está feita.

**Eliminação de N+1.** O sistema faz o oposto de N+1: um lote só, em paralelo,
sem nenhuma consulta por linha. O problema é o contrário (baixa demais de uma
vez). **Nada a fazer.**

**Pool de conexões.** O Supabase põe o Supavisor na frente do banco, e o
aplicativo fala com o PostgREST por HTTP — nunca abre conexão direta. Já
resolvido pela plataforma. **Nada a fazer.**

### 🎯 Vale muito a pena

**Paginação de dados — o maior ganho da lista inteira.** Em duas etapas:

- **Etapa A (barata, ganho enorme):** parar de recarregar tudo depois de cada
  gravação. Atualizar só o que mudou na memória. Isso elimina 84 das 85
  recargas completas. É cerca de um dia de trabalho e é de longe o melhor
  retorno do projeto.
- **Etapa B:** carregar post e pauta por mês, financeiro por competência,
  extrato pelos últimos 90 dias, com botão "carregar mais".

**Filtros e busca no servidor.** Hoje tudo é filtrado no navegador, em cima da
base inteira. É o mesmo trabalho da Etapa B — faça junto.

**Consultas só com as colunas necessárias.** As 46 consultas usam `select=*`.
Os posts carregam checklist, comentários, anexos e apontamento de horas em cada
linha — coisas que a grade do mês nunca mostra. Uma lista precisa de ~8 das 20
colunas. Como posts são 8,7 MB dos 17 MB, é aqui que está metade do ganho.
Faça junto com a paginação.

**Monitoramento de consultas lentas.** Não está ligado, e é de graça: o Supabase
já traz `pg_stat_statements`, o `index_advisor` e a aba Query Performance no
painel. São 5 minutos e é o que vai avisar **quando** o item da paginação começar
a doer de verdade.

### ⏸️ Depois

**Cache.** Não existe. A biblioteca `@tanstack/react-query` já está instalada
(o site institucional usa). Mas cache **depois** da paginação — guardar 17 MB em
cache só muda o problema de lugar.

**Paginação por cursor.** Só faz diferença em lista muito longa. Com 4.320
linhas de extrato, a paginação simples resolve. Reveja se alguma lista passar de
~50 mil linhas.

### ❌ Não vale a pena agora

**Réplica de leitura para relatórios.** Medido: **a consulta mais pesada do
sistema inteiro leva 5 ms**. O banco está parado, bocejando. Réplica de leitura é
recurso pago (Pro+) para um problema que este sistema não tem. Reveja com 50+
clientes.

**Teste de carga.** Uma agência com um login gera, na prática, 1 usuário
simultâneo. Testar concorrência aqui não responde nada. O teste que importa é o
de **volume** — e é exatamente o que eu acabei de fazer. Guardei o script
gerador; vale repetir quando a base real crescer, não vale montar teste de
concorrência.

---

## Placar final

| | Itens |
|---|---|
| ✅ **Já prontos (11)** | rate limiting no login · validação de entradas · isolamento por token do cliente · HTTPS/TLS · criptografia em repouso · hash de senhas · índices · sem N+1 · pool de conexões · trava de registros imutáveis · remoção de dado pessoal antes da IA |
| 🎯 **Vale muito a pena (6)** | **backup** · parar a recarga total · MFA · paginação + colunas enxutas + filtro no servidor · monitoramento de consultas lentas · `.gitignore` do `.env` |
| 🔸 **Pequenos ajustes (4)** | cabeçalhos de segurança · trocar a senha de demonstração · botão de novo link em formulário/dossiê/proposta · ambiente de homologação |
| ⏸️ **Só com segunda pessoa (5)** | isolamento por tenant · RBAC · auditoria geral · mascaramento na tela · cache |
| ❌ **Não fazer (6)** | criptografia de coluna (**a própria Supabase desaconselha**) · réplica de leitura · teste de concorrência · paginação por cursor · zod no lugar dos CHECK · auditoria antes de haver segundo login |

> Dois itens aparecem em duas linhas de propósito: cache e paginação por cursor
> são "depois", não "nunca".
