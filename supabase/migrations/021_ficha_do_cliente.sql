-- ============================================================================
--  Migração 021 — Ficha do cliente completa
--  Aplicar DEPOIS de schema.sql e das migrações 001 a 020.
--
--  Etapa 1 de "preencher uma vez, aparecer em todo lugar".
--
--  O problema que isto resolve: CNPJ, telefone, cidade e endereço do cliente
--  não tinham onde morar. O CNPJ só existia dentro de `crm_deal.document` ou
--  de `proposal.decider_document`, e o telefone só dentro do jsonb
--  `crm_deal.contacts`. Por isso tudo era redigitado em cada proposta e em
--  cada contrato.
--
--  O que esta migração faz: SÓ CRIA ESPAÇO. Ela não copia, não move e não
--  apaga nenhum dado existente. A passagem dos dados do CRM para a ficha é a
--  Etapa 2, com tela de conferência de conflitos, onde a pessoa decide linha a
--  linha. Rodar esta migração sozinha não muda nada do que já está gravado.
--
--  `clients.email` continua existindo e continua sendo o destino do código de
--  aprovação. Ele não é tocado aqui, e a decisão de dobrá-lo dentro da lista
--  de contatos fica para a Etapa 2.
-- ============================================================================

-- 1. Campos novos na ficha ---------------------------------------------------
--    Todos opcionais: um cliente sem CNPJ continua válido, e nenhuma tela
--    antiga passa a exigir o que antes não pedia.
alter table public.clients add column if not exists document text;
alter table public.clients add column if not exists phone    text;
alter table public.clients add column if not exists city     text;
alter table public.clients add column if not exists address  text;
alter table public.clients add column if not exists notes    text;

-- CPF tem 11 dígitos, CNPJ tem 14. A pessoa digita com ou sem pontuação, então
-- a conferência é sobre a quantidade de dígitos, não sobre o formato. Vazio
-- passa: o campo é opcional.
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'clients_document_digitos'
  ) then
    alter table public.clients add constraint clients_document_digitos
      check (
        document is null
        or length(regexp_replace(document, '[^0-9]', '', 'g')) in (11, 14)
      );
  end if;
end $$;

-- 2. Contatos do cliente -----------------------------------------------------
--    Hoje o CRM guarda vários contatos por negócio, com cargo e base legal da
--    LGPD, e a ficha do cliente guardava um e-mail solto. Esta tabela dá à
--    ficha a mesma riqueza, com as mesmas colunas de LGPD — origem, data da
--    coleta e base legal — para que o dado de terceiro nasça rastreável.
--
--    ON DELETE CASCADE: apagar o cliente apaga os contatos dele. É o certo
--    pela LGPD — o dado da pessoa não sobrevive ao cadastro que o justificava.
create table if not exists public.client_contact (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients(id) on delete cascade,
  name          text not null check (length(btrim(name)) between 1 and 120),
  role          text check (role is null or length(btrim(role)) <= 60),
  phone         text check (phone is null or length(btrim(phone)) <= 40),
  email         text check (email is null or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  -- Um contato precisa de pelo menos uma forma de falar com ele; um nome solto
  -- não serve para preencher proposta nenhuma.
  constraint client_contact_tem_contato
    check (coalesce(btrim(phone), '') <> '' or coalesce(btrim(email), '') <> ''),
  is_primary    boolean not null default false,
  -- LGPD: de onde veio, quando, e sob qual base legal.
  source        text,
  collected_at  date,
  lawful_basis  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists client_contact_client_idx
  on public.client_contact(client_id);

-- Só um principal por cliente. Índice parcial em vez de constraint: permite
-- vários contatos não-principais, e deixa o banco recusar o segundo principal
-- em vez de confiar na tela.
create unique index if not exists client_contact_um_principal
  on public.client_contact(client_id) where is_primary;

drop trigger if exists client_contact_touch_updated_at on public.client_contact;
create trigger client_contact_touch_updated_at
  before update on public.client_contact
  for each row execute function public.touch_updated_at();

-- 3. RLS ---------------------------------------------------------------------
--    Interno da agência. O contato do cliente é dado pessoal de terceiro: o
--    visitante anônimo não lê, e `get_public_calendar` não devolve nada daqui.
alter table public.client_contact enable row level security;

drop policy if exists "admin_all_client_contact" on public.client_contact;
create policy "admin_all_client_contact" on public.client_contact
  for all to authenticated using (true) with check (true);
-- Sem policy para anon, de propósito.

-- 4. Conferência --------------------------------------------------------------
--  -- os campos novos existem e são opcionais:
--  select column_name, is_nullable from information_schema.columns
--   where table_name = 'clients'
--     and column_name in ('document','phone','city','address','notes');
--
--  -- CNPJ malformado é recusado pelo banco, não só pela tela:
--  insert into public.clients (name, document) values ('Teste', '123');  -- erro
--
--  -- dois principais no mesmo cliente são recusados:
--  -- (o segundo insert com is_primary = true falha)
--
--  -- o anônimo não lê contato nenhum:
--  select tablename, policyname, roles, cmd from pg_policies
--   where tablename = 'client_contact';                      -- ALL/{authenticated}
--
--  -- nada foi copiado: a tabela nasce vazia:
--  select count(*) from public.client_contact;                            -- 0
