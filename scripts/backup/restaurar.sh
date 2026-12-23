#!/usr/bin/env bash
#
# Restaura um backup do Calendário Editorial num banco VAZIO.
#
# Uso:
#   DESTINO_DB_URL="postgresql://..." ./scripts/backup/restaurar.sh backup-2026-12-23.tar.gz
#   BACKUP_SENHA="..." DESTINO_DB_URL="..." ./scripts/backup/restaurar.sh backup-2026-12-23.tar.gz.gpg
#
# ATENÇÃO: aponte para um banco NOVO e vazio. Este script não apaga nada, mas
# restaurar por cima de dados existentes dá conflito de chave e para no meio.
#
set -euo pipefail

ARQUIVO="${1:-}"
[ -n "$ARQUIVO" ] || { echo "Uso: $0 <arquivo-de-backup>" >&2; exit 1; }
[ -f "$ARQUIVO" ] || { echo "ERRO: arquivo '$ARQUIVO' não existe." >&2; exit 1; }
[ -n "${DESTINO_DB_URL:-}" ] || { echo "ERRO: falta a variável DESTINO_DB_URL." >&2; exit 1; }

TRABALHO=$(mktemp -d)
trap 'rm -rf "$TRABALHO"' EXIT

# Descriptografa, se preciso.
if [[ "$ARQUIVO" == *.gpg ]]; then
  [ -n "${BACKUP_SENHA:-}" ] || { echo "ERRO: arquivo criptografado e BACKUP_SENHA não definida." >&2; exit 1; }
  echo "Descriptografando…"
  printf '%s' "$BACKUP_SENHA" | gpg --batch --yes --quiet --passphrase-fd 0 \
    --decrypt --output "$TRABALHO/backup.tar.gz" "$ARQUIVO"
  ARQUIVO="$TRABALHO/backup.tar.gz"
fi

echo "Abrindo o pacote…"
tar -xzf "$ARQUIVO" -C "$TRABALHO"
PASTA=$(find "$TRABALHO" -maxdepth 1 -type d -name 'backup-*' -o -maxdepth 1 -type d -name 'teste*' | head -1)
[ -n "$PASTA" ] || PASTA=$(find "$TRABALHO" -mindepth 1 -maxdepth 1 -type d | head -1)
[ -f "$PASTA/esquema.sql" ] || { echo "ERRO: não achei esquema.sql dentro do pacote." >&2; exit 1; }

echo "Restaurando a estrutura…"
psql "$DESTINO_DB_URL" -v ON_ERROR_STOP=1 -q -f "$PASTA/esquema.sql"

echo "Restaurando os dados…"
# O arquivo já começa com SET session_replication_role = replica, que desliga
# os gatilhos de imutabilidade e resolve a referência circular de finance_entry.
psql "$DESTINO_DB_URL" -v ON_ERROR_STOP=1 -q -f "$PASTA/dados.sql"

echo
echo "Conferindo…"
psql "$DESTINO_DB_URL" -tAc "
  select 'tabelas: '||count(*) from information_schema.tables where table_schema='public';"
psql "$DESTINO_DB_URL" -tAc "
  select 'regras de acesso: '||count(*) from pg_policies where schemaname='public';"
psql "$DESTINO_DB_URL" -tAc "
  select 'clientes: '||(select count(*) from public.clients)
      ||' · posts: '||(select count(*) from public.posts)
      ||' · lançamentos: '||(select count(*) from public.finance_entry);"
echo
echo "Pronto. Confira se os números batem com o que você esperava."
