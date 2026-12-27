-- 024 — Campos personalizados (Etapa 9)
--
-- "Campos novos que eu criar no futuro devem poder ser ligados a uma
-- informação já existente."
--
-- Duas tabelas:
--   field_definition — que campos existem, de que tipo, em que tela
--   field_value      — o valor de cada campo para cada registro
--
-- O campo pode ser LIGADO a uma informação da ficha (bound_to). Quando está
-- ligado, ele não guarda valor próprio: a tela lê da ficha do cliente. É o que
-- impede o mesmo dado de existir em dois lugares.

create table if not exists public.field_definition (
  id          uuid primary key default gen_random_uuid(),
  -- Onde o campo aparece.
  scope       text not null check (scope in ('cliente','negocio','projeto')),
  label       text not null check (length(btrim(label)) between 1 and 60),
  kind        text not null check (kind in
                ('texto','texto_longo','numero','data','selecao','simnao')),
  -- Opções, só para kind = 'selecao'.
  options     jsonb not null default '[]'::jsonb,
  -- Ligação a uma informação que já existe na ficha do cliente. Quando
  -- preenchido, o campo é um espelho de leitura e não guarda valor.
  bound_to    text check (bound_to is null or bound_to in
                ('name','document','email','phone','city','address','segment')),
  required    boolean not null default false,
  position    int not null default 0 check (position >= 0),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Um campo ligado à ficha não pode ser de seleção nem ter opções: o formato de
-- um CNPJ não é escolha de ninguém.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'field_definition_ligado_eh_texto') then
    alter table public.field_definition add constraint field_definition_ligado_eh_texto
      check (bound_to is null or (kind = 'texto' and jsonb_array_length(options) = 0));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'field_definition_selecao_tem_opcoes') then
    alter table public.field_definition add constraint field_definition_selecao_tem_opcoes
      check (kind <> 'selecao' or jsonb_array_length(options) > 0);
  end if;
end $$;

create index if not exists field_definition_scope_idx
  on public.field_definition (scope, position);

create table if not exists public.field_value (
  id            uuid primary key default gen_random_uuid(),
  definition_id uuid not null references public.field_definition(id) on delete cascade,
  -- Id do registro a que o valor pertence (cliente, negócio ou projeto).
  record_id     text not null,
  value         text,
  updated_at    timestamptz not null default now()
);

-- Um valor por campo por registro. Sem isto, salvar duas vezes cria dois
-- valores e a tela passa a mostrar um deles por sorte.
create unique index if not exists field_value_um_por_registro
  on public.field_value (definition_id, record_id);

drop trigger if exists field_definition_touch_updated_at on public.field_definition;
create trigger field_definition_touch_updated_at before update on public.field_definition
  for each row execute function public.touch_updated_at();
drop trigger if exists field_value_touch_updated_at on public.field_value;
create trigger field_value_touch_updated_at before update on public.field_value
  for each row execute function public.touch_updated_at();

alter table public.field_definition enable row level security;
alter table public.field_value enable row level security;
drop policy if exists admin_all_field_definition on public.field_definition;
create policy admin_all_field_definition on public.field_definition
  for all to authenticated using (true) with check (true);
drop policy if exists admin_all_field_value on public.field_value;
create policy admin_all_field_value on public.field_value
  for all to authenticated using (true) with check (true);
