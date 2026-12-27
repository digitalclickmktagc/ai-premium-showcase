-- 023 — As etapas do funil viram dados (Etapa 6)
--
-- Até aqui as 11 etapas do funil estavam ESCRITAS DENTRO DO CÓDIGO, na função
-- defaultStages(). Não havia tabela, não havia como renomear, reordenar nem
-- criar etapa nenhuma: mudar o funil exigia mexer no código e publicar de novo.
--
-- Esta migração cria a tabela e a semeia com exatamente as mesmas 11 etapas que
-- o código tinha, com os mesmos ids. Assim os negócios que já existem continuam
-- apontando para a etapa certa — crm_deal.stage_id é texto livre, sem chave
-- estrangeira, então um id diferente deixaria os cards órfãos.

create table if not exists public.crm_stage (
  id                   text primary key,
  phase                text not null check (phase in ('prospeccao','oportunidade')),
  name                 text not null check (length(btrim(name)) between 1 and 60),
  position             int  not null check (position >= 0),
  kind                 text not null check (kind in ('aberta','ganho','perda')),
  default_probability  int  not null default 0 check (default_probability between 0 and 100),
  requires_proposal    boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists crm_stage_phase_idx on public.crm_stage (phase, position);

-- Cada funil precisa de exatamente um destino de ganho e um de perda. Sem isso
-- o card ganho não tem para onde ir, e o relatório de conversão mente.
create unique index if not exists crm_stage_um_ganho_por_funil
  on public.crm_stage (phase) where kind = 'ganho';
create unique index if not exists crm_stage_uma_perda_por_funil
  on public.crm_stage (phase) where kind = 'perda';

drop trigger if exists crm_stage_touch_updated_at on public.crm_stage;
create trigger crm_stage_touch_updated_at before update on public.crm_stage
  for each row execute function public.touch_updated_at();

alter table public.crm_stage enable row level security;
drop policy if exists admin_all_crm_stage on public.crm_stage;
create policy admin_all_crm_stage on public.crm_stage
  for all to authenticated using (true) with check (true);

-- As mesmas 11 etapas que estavam no código, com os mesmos ids.
insert into public.crm_stage (id, phase, name, position, kind, default_probability, requires_proposal)
values
  ('stage:prospeccao:0',   'prospeccao',   'A abordar',     0, 'aberta',   5, false),
  ('stage:prospeccao:1',   'prospeccao',   'Abordado',      1, 'aberta',  10, false),
  ('stage:prospeccao:2',   'prospeccao',   'Respondeu',     2, 'aberta',  20, false),
  ('stage:prospeccao:3',   'prospeccao',   'Qualificado',   3, 'aberta',  30, false),
  ('stage:oportunidade:0', 'oportunidade', 'Novo',          0, 'aberta',  10, false),
  ('stage:oportunidade:1', 'oportunidade', 'Contato feito', 1, 'aberta',  20, false),
  ('stage:oportunidade:2', 'oportunidade', 'Diagnóstico',   2, 'aberta',  40, false),
  ('stage:oportunidade:3', 'oportunidade', 'Proposta',      3, 'aberta',  60, true),
  ('stage:oportunidade:4', 'oportunidade', 'Negociação',    4, 'aberta',  80, false),
  ('stage:oportunidade:5', 'oportunidade', 'Ganho',         5, 'ganho',  100, false),
  ('stage:oportunidade:6', 'oportunidade', 'Perdido',       6, 'perda',    0, false)
on conflict (id) do nothing;
