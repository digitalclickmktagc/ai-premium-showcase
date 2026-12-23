# Backup e restauração

Escrito em 23/12/2026, em linguagem simples.

## Por que isto existe

A documentação do Supabase diz, com todas as letras:

> *"We automatically back up all Pro, Team, and Enterprise Plan projects on a
> daily basis."*

Traduzindo: eles fazem backup diário dos planos **pagos**. O plano gratuito
**não está na lista**. Ou seja: até agora, **o sistema não tinha backup nenhum**.
Se o projeto fosse apagado por engano, suspenso ou corrompido, não haveria de
onde voltar.

Isto aqui resolve isso de graça.

---

## O que foi montado

**Um backup automático, todo dia de madrugada**, que:

1. Baixa **tudo** do banco — as 42 tabelas, as regras de acesso, as funções, os
   gatilhos e, principalmente, **o seu login**;
2. **Criptografa** o arquivo com AES-256 antes de ele sair de lá;
3. Guarda por **90 dias**, dando 90 pontos de retorno no tempo.

E **dois scripts** que você pode rodar na sua própria máquina quando quiser:
um para fazer o backup e outro para restaurar.

### Por que o arquivo é criptografado

Porque **este repositório é público**, e a documentação do GitHub diz que
*"People who are signed into GitHub and have read access to a repository can
download workflow artifacts"* — em repositório público, isso quer dizer
**qualquer pessoa com conta no GitHub**.

O backup contém e-mail, telefone, CPF/CNPJ, contratos assinados, financeiro e
contatos de **todos os seus clientes**. É o arquivo mais sensível do sistema
inteiro. Por isso ele é criptografado antes de virar artefato, e o processo
**se recusa a rodar** se a senha não estiver configurada.

---

## O que depende de você ⏱️ 10 minutos

Dois segredos no GitHub. Uma vez só.

1. Abra o repositório no GitHub → **Settings** → **Secrets and variables** →
   **Actions** → **New repository secret**.

2. **Primeiro segredo — o endereço do banco**
   - Name: `SUPABASE_DB_URL`
   - Secret: pegue no Supabase em **Project Settings → Database → Connection
     string → URI**. É um texto que começa com `postgresql://`.
   - ⚠️ Essa senha **não é** a chave `anon` que já está no projeto. É a senha do
     banco, que só você tem. Se não lembrar, dá para redefinir na mesma tela.

3. **Segundo segredo — a senha do backup**
   - Name: `BACKUP_SENHA`
   - Secret: invente uma senha **longa** (no mínimo 16 caracteres; uma frase
     inteira serve bem, tipo `cafe-com-pao-na-terca-feira-42`).
   - 🔑 **Guarde essa senha num gerenciador de senhas agora.** Sem ela o backup
     não abre. Não existe "esqueci minha senha" aqui — perdeu a senha, perdeu o
     backup.

4. Vá na aba **Actions** → **Backup do banco** → **Run workflow**, para rodar
   uma vez na hora e conferir que funciona. Deve ficar verde em uns 2 minutos.

5. Clique no job que rodou e desça até **Artifacts**. Deve ter um arquivo
   `backup-....tar.gz.gpg`. **Baixe esse arquivo e guarde uma cópia fora do
   GitHub** — no seu computador ou no seu Google Drive. Backup que mora num
   lugar só não é backup.

6. **Falta um passo que não é segredo:** o GitHub só roda tarefa agendada a
   partir do **ramo principal** (`main`) — está na documentação deles:
   *"Scheduled workflows will only run on the default branch"*. Como este
   trabalho todo está no ramo de testes, o backup ainda **não roda sozinho**.
   Quando você validar, me peça para levar o robô de backup para o `main`; aí
   sim ele passa a rodar todo dia às 04:41 da manhã. Até lá, dá para rodar à
   mão pela aba Actions sempre que quiser.

> Se o job falhar algum dia, o GitHub te manda e-mail. Não ignore esse e-mail.

---

## Como fazer um backup na sua máquina

Serve para ter uma cópia local antes de mexer em algo importante.

Precisa do `pg_dump` instalado (no Mac: `brew install libpq`; no Windows:
instale o PostgreSQL e use o terminal dele; no Linux:
`sudo apt install postgresql-client-17`).

```bash
export SUPABASE_DB_URL="postgresql://...sua URI do Supabase..."
export BACKUP_SENHA="sua senha longa"
./scripts/backup/fazer-backup.sh
```

Sai um arquivo `backup-AAAA-MM-DD.tar.gz.gpg` na pasta atual.

Se for ficar só na sua máquina, dá para rodar sem o `BACKUP_SENHA` — o script
avisa que está sem criptografia e gera um `.tar.gz` comum.

---

## Como restaurar

### Antes de precisar: teste uma vez

**Backup que nunca foi restaurado não é backup, é esperança.** Reserve 20
minutos e faça o teste abaixo uma vez, com calma, enquanto está tudo bem.

### O procedimento

1. Crie um **projeto novo e vazio** no Supabase (não mexa no que está no ar).
2. Pegue a URI do projeto novo, em Project Settings → Database.
3. Rode:

```bash
export DESTINO_DB_URL="postgresql://...URI do projeto NOVO..."
export BACKUP_SENHA="sua senha longa"
./scripts/backup/restaurar.sh backup-2026-12-23.tar.gz.gpg
```

4. No fim ele imprime quantas tabelas, quantas regras de acesso e quantos
   clientes, posts e lançamentos entraram. **Confira se os números fazem
   sentido.**
5. Troque a URL e a chave no `.env` para apontar para o projeto novo, suba o
   site de novo, e entre. Seu login vem junto no backup — a mesma senha de
   antes continua valendo.

### O detalhe técnico que faz isso funcionar

O arquivo de dados começa com uma linha
`SET session_replication_role = replica;`. Ela desliga os gatilhos durante a
restauração — e isso é **essencial neste sistema**, porque ele tem travas que
proíbem mexer em contrato assinado, proposta enviada e lançamento liquidado.
Sem essa linha, a própria proteção do sistema impediria a restauração.
(O `finance_entry` também referencia a si mesmo, no campo de estorno, o que
atrapalharia a ordem de inserção.)

---

## O que foi testado, e como

Tudo isto rodou de verdade, num PostgreSQL 16 com o
`instalacao-completa.sql` aplicado e **3 anos de operação de uma agência de 12
clientes** (22.500 linhas):

| Teste | Resultado |
|---|---|
| Backup de 17 MB de dados | arquivo de **904 kB** |
| Restauração num banco vazio | **42 tabelas, 45 regras de acesso** |
| Todas as tabelas conferem? | **sim, as 42 com a mesma contagem** |
| O conteúdo é o mesmo? | **sim** — soma de verificação dos 6.912 posts idêntica |
| Caminho criptografado completo | backup → cifra → decifra → restaura → **idêntico** |
| Arquivo cifrado sem a senha | `PGP symmetric key encrypted data - AES256`, não abre |
| Senha errada | recusada (`Bad session key`) |
| Banco fora do ar | **falha e não gera arquivo** |
| Banco vazio | **recusa**: "saiu pequeno demais para ser verdadeiro" |
| Falta a URL do banco | para na hora, com a instrução de onde achar |

O único passo que **não** deu para testar aqui é a instalação do
`postgresql-client-17` no runner do GitHub (a rede deste ambiente não alcança
`apt.postgresql.org`). Por isso o workflow **confere a versão instalada** logo
depois e falha se não for 17 ou maior, em vez de seguir e gerar um backup
quebrado.

---

## Perguntas que você provavelmente vai fazer

**Isso custa alguma coisa?** Não. O GitHub Actions é gratuito em repositório
público e o backup inteiro tem menos de 1 MB.

**E se eu quiser o backup oficial da Supabase?** O plano Pro custa US$ 25 por
mês e faz backup diário com 7 dias de retenção. Vale quando a agência não puder
mais parar. Mesmo nesse caso, **mantenha este backup também**: um backup que
mora na mesma empresa que o banco não protege contra a conta ser suspensa.

**O backup pega os arquivos (imagens dos posts)?** Não. Pega só o banco. As
imagens ficam no Storage do Supabase, que é outra coisa — se um dia você
começar a guardar arte dentro do sistema, me chame para incluir.

**Posso apagar backups antigos?** Eles somem sozinhos em 90 dias. Guarde fora do
GitHub os que importam (fim de mês, por exemplo).
