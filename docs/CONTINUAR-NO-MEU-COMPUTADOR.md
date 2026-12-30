# Continuar este projeto no seu computador

## Repositório e branch

| | |
|---|---|
| Endereço | `https://github.com/digitalclickmktagc/ai-premium-showcase` |
| Branch com todo o trabalho | `claude/benchmark-orkestrya-testes` |
| Branch principal | `main` (só recebeu o robô de backup, via PR #11) |

> ⚠️ **Este repositório é público.** Qualquer pessoa com o endereço lê o código.
> Nunca salve aqui chave `service_role`, senha de banco ou token.

## Baixar

```bash
git clone https://github.com/digitalclickmktagc/ai-premium-showcase.git
cd ai-premium-showcase
git checkout claude/benchmark-orkestrya-testes
npm ci
```

Use `npm ci` (não `npm install`): instala exatamente as versões do
`package-lock.json`. Testado com **Node 22** e **npm 10**.

Existe um `bun.lockb` no repositório, de um uso antigo. **Ignore-o** — o
`package-lock.json` é o que está em dia.

## Rodar

```bash
npm run dev          # servidor local, http://localhost:5173
npm test             # 749 testes
npm run lint         # eslint
npm run build        # build de produção, sai em dist/
```

Outros comandos úteis:

```bash
npm run dev:test     # roda sem banco, 100% no navegador (localStorage)
npm run demo         # gera a demonstração navegável em dist-demo/
npm run preview      # serve o build de produção para conferir
```

Para entrar no painel em modo local: `admin@digitalclick.com` / `nexa2026`.

## Variáveis de ambiente (só os nomes)

**No `.env` do projeto** — o arquivo já existe no repositório com a URL e a
chave publicável. A chave publicável é **pública por desenho**: ela vai dentro
do pacote que roda no navegador, e quem protege os dados são as regras de
acesso do banco, não o segredo dela.

| Nome | Para quê |
|---|---|
| `VITE_SUPABASE_URL` | endereço do projeto Supabase |
| `VITE_SUPABASE_ANON_KEY` | chave publicável (**nunca** a `service_role`) |
| `VITE_ADMIN_EMAIL` | login do modo local, quando não há Supabase |
| `VITE_ADMIN_PASSWORD` | senha do modo local |
| `VITE_ADMIN_NAME` | nome exibido no modo local |
| `VITE_APP_ENV` | `test` marca o build como ambiente de teste |
| `VITE_ROUTER` | `hash` para hospedagem em subpasta |
| `VITE_DEMO` | `1` gera o build de demonstração |
| `VITE_FEATURE_CLIENT_HUB` | liga o hub do cliente (hoje desligado) |

**Nos segredos do GitHub** (Settings → Secrets and variables → Actions) — para
o robô de backup funcionar:

| Nome | Para quê |
|---|---|
| `SUPABASE_DB_URL` | string de conexão do banco (**é um segredo de verdade**) |
| `BACKUP_SENHA` | senha que cifra o arquivo de backup |

Se perder a `BACKUP_SENHA`, o backup não abre. Guarde num gerenciador de senhas.

### Para trabalhar local sem risco

Se precisar de uma chave só sua, crie um **`.env.local`**. O `.gitignore` já
cobre esse arquivo (pela regra `*.local`), então ele nunca vai para o GitHub.
O Vite dá preferência a ele sobre o `.env`.

## O que está pendente

1. **PR #11** — aberto, verde, esperando você mesclar. Leva o robô de backup
   para a `main`. Só depois disso ele passa a rodar.
2. **Migrações 021 a 024** — colar no SQL Editor do Supabase, **depois de um
   backup**. São a ficha do cliente, a ficha da agência, as etapas do funil e
   os campos personalizados.
3. **Design system** — etapas 1 e 2 feitas, mais a amostra da tela de clientes.
   Faltam `/ds-3-componentes`, `/ds-4-telas` e `/ds-5-revisao`. O estado está
   em `DESIGN_PROGRESS.md`.

## Mapa dos documentos

| Arquivo | O que é |
|---|---|
| `DESIGN.md` | o guia de design |
| `DESIGN_PROGRESS.md` | onde a migração de design parou |
| `docs/PLANO-CADASTRO-UNICO.md` | o plano do "preencher uma vez" |
| `docs/BACKUP-E-RESTAURACAO.md` | como salvar e restaurar o banco |
| `docs/PUBLICAR.md` | como publicar em produção |
| `docs/ROTEIRO-DE-CONFERENCIA.md` | passeio de 10 minutos pelo sistema |
| `supabase/instalacao-completa.sql` | banco inteiro num arquivo só |
