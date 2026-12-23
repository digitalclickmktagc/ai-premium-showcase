# Como está a nossa segurança — 23/12/2026

Em linguagem simples, sem termo técnico sem explicação.
Conferido no código e nos registros de execução reais, não de memória.

---

# Primeiro: duas coisas que você precisa saber hoje

## 🔴 1. O banco de dados não responde há 6 dias

O robô que mantém o banco acordado roda todo dia. Ele funcionou 49 vezes.
**A última vez que deu certo foi em 17 de dezembro.** De 18 de dezembro para cá,
falhou todos os dias, sempre com o mesmo erro:

```
curl: (6) Could not resolve host: hpfjlw….supabase.co
```

"Could not resolve host" quer dizer que **esse endereço não existe mais na
internet**. Isso é diferente de "o banco está dormindo": um banco dormindo
responde dizendo que está dormindo. Um endereço que sumiu não responde nada.

**O que pode ter acontecido:** o projeto no Supabase foi apagado, ou nunca
terminou de ser criado, ou você criou outro projeto e o endereço guardado no
sistema é o antigo.

**O que fazer:** entre em [supabase.com](https://supabase.com) e veja se o
projeto ainda está lá. Me diga o que aparece — se o projeto sumiu, o caminho é
criar um novo e rodar o `instalacao-completa.sql` de novo (Tarefas 1 e 2 do
guia). É meia hora.

> **O lado bom:** se não há banco no ar, também não há dado de cliente exposto.
> O risco aqui não é de vazamento, é de **não existir sistema funcionando**.

## 🔴 2. Preciso corrigir o que eu disse ontem sobre o backup

Eu disse que o backup "acontece sozinho todo dia às 04:41". **Ainda não.**

Fui conferir e a documentação do GitHub diz: *"Scheduled workflows will only run
on the default branch"* — tarefa agendada só roda a partir do ramo principal. O
backup está no ramo de testes `claude/benchmark-orkestrya-testes`, que é onde
você pediu que tudo ficasse até validar.

Confirmei na prática: o GitHub lista hoje **um** robô só (o que mantém o banco
acordado, que está no ramo principal) e **não enxerga** o de backup.

**Ou seja:** o backup está construído e testado, mas **desligado**. Para ligar,
além dos dois segredos, ele precisa ir para o ramo principal. Isso é uma decisão
sua, não minha — é o primeiro pedaço deste trabalho a sair do ramo de testes.

---

# O que está protegendo você agora

Estas são as proteções que já estão de pé no código, hoje:

| Proteção | Como funciona, em miúdos |
|---|---|
| **Senha guardada com segurança** | Sua senha nunca é guardada como texto. Vira um embaralhado irreversível (bcrypt), feito pelo Supabase. Nem eu, nem você, nem o Supabase conseguem ler sua senha. |
| **Tranca contra chute de senha** | Se alguém tentar adivinhar sua senha, o Supabase bloqueia por endereço de internet e devolve erro. Vem de fábrica, em todos os planos. |
| **Cadeado no navegador (HTTPS)** | Tudo que sai do seu computador vai criptografado. Supabase e Vercel não aceitam conexão sem cadeado. |
| **Disco criptografado** | Os dados ficam criptografados no disco do servidor. A plataforma cuida disso. |
| **Visitante anônimo não lê nada** | Nenhuma das 42 tabelas tem permissão para visitante anônimo. Mesmo com a chave pública do sistema em mãos, alguém de fora não consegue listar cliente, post, contrato nem lançamento. |
| **Cada cliente só vê o dele** | O calendário do cliente abre por um link com código próprio. A resposta é montada campo a campo no servidor, e a **nota interna fica de fora de propósito** — ela nunca sai para o lado do cliente. |
| **151 regras de validação no banco** | Status inválido, valor negativo, campo obrigatório vazio e JSON malformado são recusados pelo próprio banco. Ninguém contorna, nem por fora do aplicativo. (Isso foi testado: o banco recusou 8 tentativas minhas de inserir dado errado.) |
| **Registro que não pode ser mexido** | Contrato assinado, proposta enviada e lançamento liquidado ficam travados. Nem por engano, nem de propósito. |
| **A IA não vê dado pessoal** | Antes de qualquer texto ir para a inteligência artificial, e-mail, telefone, CPF/CNPJ, token e chave são apagados. E a IA nunca grava nada sozinha. |
| **Modo demonstração não vaza para produção** | A escolha entre "banco de verdade" e "modo demonstração" é feita na hora de montar o site, não na hora de usar. Então, mesmo com o banco fora do ar, o sistema **não** cai sozinho no modo demonstração com a senha de exemplo. Ele simplesmente não deixa entrar. |

---

# O que está construído mas ainda desligado

| Item | O que falta |
|---|---|
| **Backup diário** | Dois segredos no GitHub + levar o robô para o ramo principal. Já testei a restauração de ponta a ponta: 42 tabelas, 6.912 posts, conteúdo idêntico ao original. |
| **Assistente de IA** | Vem desligado de propósito. Só liga se você quiser e puser a chave. |
| **Hub do cliente** | Construído e desligado por decisão sua. |

---

# O que ainda está aberto

Sendo honesto, em ordem de importância:

### 🔴 Não existe verificação em duas etapas no login
Hoje **uma senha é tudo** que separa alguém de todos os contratos, do financeiro
inteiro e dos contatos de todos os clientes. Se essa senha vazar — num
computador infectado, num e-mail falso, num papel — acabou. O Supabase já
suporta o aplicativo autenticador do celular; falta construir as telas. É meio
dia de trabalho e é o item mais valioso da fila depois do backup.

### 🟠 Um login só, com acesso total
Não é problema hoje, porque só você entra. Vira problema **no dia em que você
der acesso a um funcionário ou freelancer**: ele enxerga tudo, de todos os
clientes, sem exceção. Não dá para dar acesso parcial. Se esse dia estiver
chegando, me avise antes.

### 🟠 Faltam avisos de privacidade nas páginas públicas
Os formulários de briefing e a página de reservas coletam dado de pessoas que
não são suas clientes. Falta: aviso de privacidade, prazo de descarte escrito e
um botão de "apagar os dados desta pessoa". É aí que mora a exposição de LGPD —
não no seu dado, no de terceiros.

### 🟡 Três links públicos não têm botão de trocar o código
São cinco portas públicas no sistema: calendário do cliente, página de reservas,
formulário, dossiê e proposta. Calendário e reservas já têm o botão "gerar novo
link". **Formulário, dossiê e proposta não têm** — se um desses links vazar, não
há como invalidar. Meia hora de trabalho.

### 🟡 O `.gitignore` não protege arquivos de senha
Hoje não há senha nenhuma vazada: o que está guardado no GitHub é só o endereço
do projeto e a chave pública, que é pública por desenho — ela viaja dentro do
próprio site. **Mas** não existe regra impedindo que a próxima chave que alguém
guardar localmente vá junto. São 5 minutos para fechar.

### 🟡 Faltam cabeçalhos de segurança no site
O site não declara as proteções extras que o navegador sabe aplicar (bloqueio de
conteúdo de terceiros, proibição de abrir o site dentro de outro site). 10
minutos.

---

# E o que decidimos NÃO fazer

**Criptografar campo por campo no banco.** Parece mais seguro e não é — neste
caso específico aumentaria o risco. A própria Supabase desaconselha, por
"complexidade operacional alta e risco de configurar errado", e a ferramenta
deles para isso está sendo descontinuada. O sistema não guarda cartão nem dado
de saúde; os campos sensíveis são e-mail, telefone e CPF/CNPJ, que as regras de
acesso já protegem. Se a chave se perdesse, o dado se perderia junto.

---

# Resumo honesto, em três frases

1. **Para o dado que existe, as proteções de base estão boas**: senha
   irreversível, tranca contra chute, visitante anônimo sem acesso a nada,
   nota interna que nunca sai, e 151 validações que o banco faz cumprir.
2. **O elo fraco é o login**: uma senha só, sem segunda etapa, abrindo tudo.
3. **Mas o problema mais urgente não é nenhum dos dois**: é que o banco não
   responde há 6 dias, e o backup que eu montei ainda está desligado. Resolver
   esses dois vale mais do que qualquer item novo de segurança.

---

## A fila, na ordem que eu faria

| # | O quê | Quem faz | Tempo |
|---|---|---|---|
| 1 | Ver no Supabase se o projeto ainda existe | Você | 5 min |
| 2 | Ligar o backup (2 segredos + ramo principal) | Você + eu | 10 min |
| 3 | Verificação em duas etapas no login | Eu | meio dia |
| 4 | `.gitignore`, cabeçalhos, botão de novo link | Eu | 1 hora |
| 5 | Avisos de privacidade nas páginas públicas | Eu + advogado | 1 dia |
| 6 | Acesso por perfil (só quando houver 2ª pessoa) | Eu | 2 dias |

Qualquer dúvida, me diga **qual número** e eu detalho.
