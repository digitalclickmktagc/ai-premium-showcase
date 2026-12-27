-- 022 — Ficha da agência (Etapa 5 de "preencher uma vez, aparecer em todo lugar")
--
-- Até aqui o sistema não guardava NADA sobre a própria agência. A tabela
-- agency_settings existia só para os pesos do score de saúde dos projetos. Por
-- isso todo contrato pedia de novo o nome e o CNPJ da contratada, e a variável
-- {{agencia.documento}} dependia de alguém digitar na hora.
--
-- Esta migração só acrescenta colunas. Não move, não copia e não apaga nada.

alter table public.agency_settings add column if not exists name          text;
alter table public.agency_settings add column if not exists document      text;
alter table public.agency_settings add column if not exists email         text;
alter table public.agency_settings add column if not exists phone         text;
alter table public.agency_settings add column if not exists address       text;
alter table public.agency_settings add column if not exists city          text;
alter table public.agency_settings add column if not exists signer_name   text;
alter table public.agency_settings add column if not exists signer_role   text;
alter table public.agency_settings add column if not exists pix_key       text;
alter table public.agency_settings add column if not exists bank_details  text;

-- O mesmo critério da ficha do cliente: 11 dígitos (CPF) ou 14 (CNPJ), ou nada.
-- Validar no banco é o único lugar que nenhuma tela contorna.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'agency_settings_document_digitos') then
    alter table public.agency_settings add constraint agency_settings_document_digitos
      check (document is null or length(regexp_replace(document, '\D', '', 'g')) in (11, 14));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'agency_settings_email_formato') then
    alter table public.agency_settings add constraint agency_settings_email_formato
      check (email is null or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$');
  end if;
end $$;

-- A linha única precisa existir para a tela ter o que editar. O insert é
-- idempotente: rodar a migração duas vezes não cria uma segunda linha, porque
-- id é chave primária com check (id = 1).
insert into public.agency_settings (id) values (1) on conflict (id) do nothing;
