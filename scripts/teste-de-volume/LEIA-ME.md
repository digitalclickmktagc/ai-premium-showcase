# Teste de volume

Mede quanto o aplicativo baixa quando a base cresce. **Não é teste de
concorrência** — uma agência com um login gera um usuário simultâneo, e isso
não precisa de teste.

`gerar-volume.sql` cria 3 anos de operação de uma agência com 12 clientes
(~22.500 linhas) em um banco que já tenha o `instalacao-completa.sql` aplicado.

## Como rodar

```bash
# 1. banco limpo com o esquema completo
createdb agencia
psql -d agencia -c "create role anon nologin; create role authenticated nologin; create role service_role nologin;"
psql -d agencia -f supabase/instalacao-completa.sql

# 2. encher de dados
psql -d agencia -f scripts/teste-de-volume/gerar-volume.sql

# 3. medir o tamanho do que a abertura do app baixa
psql -d agencia -tAc "select pg_size_pretty(octet_length((select json_agg(x)::text from posts x))::bigint);"

# 4. ver se as consultas usam índice
psql -d agencia -c "explain (analyze, buffers) select * from finance_entry order by due_date desc;"
```

## Resultado de 23/12/2026

| Medida | Valor |
|---|---|
| Linhas geradas | 22.500 |
| JSON baixado na abertura | **17 MB** em 39 consultas |
| Consulta mais pesada do sistema | **5 ms** |
| Posts que a Agenda usa (mês) | 242 kB de 8.724 kB — **36× a mais** |

Leitura: o banco não é o gargalo; o volume baixado de uma vez é.
Ver `docs/AVALIACAO-SEGURANCA-E-DESEMPENHO.md`.
