#!/usr/bin/env bash
#
# Backup completo do banco do Calendário Editorial.
#
# Gera três arquivos, exatamente com as mesmas opções que o CLI da Supabase
# usaria (conferidas com `supabase db dump --dry-run`), mas chamando o pg_dump
# direto — o CLI exige Docker, o pg_dump não. Assim o mesmo script roda no
# GitHub Actions e no seu computador.
#
#   papeis.sql   — papéis do banco (normalmente vazio neste projeto)
#   esquema.sql  — tabelas, funções, gatilhos e regras de acesso
#   dados.sql    — todas as linhas, INCLUSIVE o seu login (auth.users)
#
# Uso:
#   SUPABASE_DB_URL="postgresql://..." ./scripts/backup/fazer-backup.sh [pasta-de-saida]
#
# Para criptografar (recomendado se o arquivo for sair da sua máquina):
#   BACKUP_SENHA="uma senha longa" SUPABASE_DB_URL="..." ./scripts/backup/fazer-backup.sh
#
set -euo pipefail

SAIDA="${1:-backup-$(date -u +%Y-%m-%d)}"

if [ -z "${SUPABASE_DB_URL:-}" ]; then
  echo "ERRO: falta a variável SUPABASE_DB_URL." >&2
  echo "      Pegue em: Supabase → Project Settings → Database → Connection string → URI" >&2
  echo "      (a senha do banco NÃO é a mesma coisa que a chave anon)" >&2
  exit 1
fi

command -v pg_dump >/dev/null || { echo "ERRO: pg_dump não encontrado. Instale o postgresql-client." >&2; exit 1; }

# O pg_dump recusa bancos mais novos que ele. A Supabase roda PostgreSQL 15 ou
# 17 dependendo de quando o projeto foi criado.
VERSAO_CLIENTE=$(pg_dump --version | grep -oE '[0-9]+' | head -1)
VERSAO_SERVIDOR=$(psql "$SUPABASE_DB_URL" -tAc "show server_version;" 2>/dev/null | grep -oE '^[0-9]+' || echo "")
if [ -n "$VERSAO_SERVIDOR" ] && [ "$VERSAO_CLIENTE" -lt "$VERSAO_SERVIDOR" ]; then
  echo "ERRO: seu pg_dump é da versão $VERSAO_CLIENTE e o banco é da $VERSAO_SERVIDOR." >&2
  echo "      Instale o postgresql-client-$VERSAO_SERVIDOR ou mais novo." >&2
  exit 1
fi

mkdir -p "$SAIDA"
echo "Salvando em: $SAIDA/"

# Esquemas que a plataforma mantém e que um projeto novo já traz prontos.
EXCLUIR_ESQUEMA_ESTRUTURA="information_schema|pg_*|_analytics|_realtime|_supavisor|auth|etl|extensions|pgbouncer|realtime|storage|supabase_functions|supabase_migrations|cron|dbdev|graphql|graphql_public|net|pgmq|pgsodium|pgsodium_masks|pgtle|repack|tiger|tiger_data|timescaledb_*|_timescaledb_*|topology|vault"
# Nos DADOS o auth entra: é onde mora o seu usuário de login.
EXCLUIR_ESQUEMA_DADOS="information_schema|pg_*|graphql|graphql_public|pgsodium|pgsodium_masks|pgtle|repack|tiger|tiger_data|timescaledb_*|_timescaledb_*|topology|vault|etl|extensions|pgbouncer|realtime|supabase_migrations|_analytics|_realtime|_supavisor"

echo "  [1/3] papéis…"
pg_dumpall --dbname "$SUPABASE_DB_URL" --roles-only --no-role-passwords --no-comments --quote-all-identifier 2>/dev/null \
  | sed -E 's/^\\(un)?restrict .*$/-- &/' \
  | grep -vE '^(CREATE|ALTER) ROLE "(anon|authenticated|authenticator|cli_login_.*|dashboard_user|pgbouncer|postgres|service_role|supabase_.*|pgsodium_.*|pgtle_admin)"' \
  > "$SAIDA/papeis.sql" || true

echo "  [2/3] estrutura…"
pg_dump "$SUPABASE_DB_URL" \
  --schema-only --quote-all-identifier \
  --exclude-schema "$EXCLUIR_ESQUEMA_ESTRUTURA" \
  | sed -E 's/^\\(un)?restrict .*$/-- &/' \
  | sed -E 's/^CREATE SCHEMA "/CREATE SCHEMA IF NOT EXISTS "/' \
  | sed -E 's/^CREATE TABLE "/CREATE TABLE IF NOT EXISTS "/' \
  | sed -E 's/^CREATE SEQUENCE "/CREATE SEQUENCE IF NOT EXISTS "/' \
  | sed -E 's/^CREATE VIEW "/CREATE OR REPLACE VIEW "/' \
  | sed -E 's/^CREATE FUNCTION "/CREATE OR REPLACE FUNCTION "/' \
  | sed -E 's/^CREATE PUBLICATION "supabase_realtime/-- &/' \
  | sed -E 's/^ALTER PUBLICATION "supabase_realtime/-- &/' \
  | sed -E 's/^SET transaction_timeout = 0;/-- &/' \
  > "$SAIDA/esquema.sql"

echo "  [3/3] dados…"
# A primeira linha é essencial: sem ela a restauração QUEBRA neste banco.
# O sistema tem gatilhos que proíbem mexer em contrato assinado, proposta
# enviada e lançamento liquidado — e eles disparariam durante a restauração.
{
  echo "SET session_replication_role = replica;"
  echo ""
  pg_dump "$SUPABASE_DB_URL" \
    --data-only --quote-all-identifier \
    --exclude-schema "$EXCLUIR_ESQUEMA_DADOS" \
    --exclude-table "auth.schema_migrations" \
    --exclude-table "storage.migrations" \
    --exclude-table "supabase_functions.migrations" \
    --schema "*" \
    | sed -E 's/^\\(un)?restrict .*$/-- &/'
  echo ""
  echo "RESET ALL;"
} > "$SAIDA/dados.sql"

# Confere que o backup não saiu vazio: um arquivo de dados sem nenhum COPY é
# um backup inútil que parece bem-sucedido.
LINHAS_COPY=$(grep -c "^COPY " "$SAIDA/dados.sql" || true)
TABELAS=$(grep -c "^CREATE TABLE" "$SAIDA/esquema.sql" || true)
echo
echo "Conferência: $TABELAS tabelas na estrutura, $LINHAS_COPY blocos de dados."
if [ "$TABELAS" -lt 10 ] || [ "$LINHAS_COPY" -lt 5 ]; then
  echo "ERRO: o backup saiu pequeno demais para ser verdadeiro. Não confie nele." >&2
  exit 1
fi

# Junta e comprime.
ARQUIVO="$SAIDA.tar.gz"
tar -czf "$ARQUIVO" -C "$(dirname "$SAIDA")" "$(basename "$SAIDA")"
rm -rf "$SAIDA"
echo "Arquivo: $ARQUIVO ($(du -h "$ARQUIVO" | cut -f1))"

# Criptografia. Obrigatória quando o arquivo vai para fora da sua máquina:
# ele contém e-mail, telefone, CPF/CNPJ, contratos e financeiro de TODOS os
# seus clientes.
if [ -n "${BACKUP_SENHA:-}" ]; then
  command -v gpg >/dev/null || { echo "ERRO: gpg não encontrado." >&2; exit 1; }
  printf '%s' "$BACKUP_SENHA" | gpg --batch --yes --quiet \
    --symmetric --cipher-algo AES256 \
    --passphrase-fd 0 \
    --output "$ARQUIVO.gpg" "$ARQUIVO"
  rm -f "$ARQUIVO"
  echo "Criptografado: $ARQUIVO.gpg ($(du -h "$ARQUIVO.gpg" | cut -f1))"
  echo
  echo "Para abrir:  gpg -d $ARQUIVO.gpg > ${ARQUIVO}"
else
  echo
  echo "AVISO: sem criptografia (BACKUP_SENHA não definida)."
  echo "       Este arquivo tem dado pessoal de todos os seus clientes."
  echo "       Não suba para lugar nenhum sem criptografar."
fi
