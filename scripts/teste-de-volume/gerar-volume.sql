set session_replication_role = replica;
truncate public.clients, public.finance_account, public.finance_category, public.crm_deal, public.idea, public.briefing_form, public.proposal, public.pauta_item, public.statement_line, public.finance_entry, public.script, public.posts, public.calendars cascade;

insert into public.clients (id, name, color, logo_url, handle, active, created_at, email, status, segment, pinned, served_since)
select gen_random_uuid(), 'Cliente '||g, '#3b82f6', null, '@cliente'||g, g <= 9, now() - interval '36 months',
       'contato'||g||'@exemplo.com.br', case when g <= 9 then 'active' else 'paused' end, 'varejo', false, (now() - interval '36 months')::date
from generate_series(1,12) g;

insert into public.calendars (id, client_id, name, share_token, created_at)
select gen_random_uuid(), c.id, c.name||' — editorial', encode(gen_random_bytes(16),'hex'), c.created_at from public.clients c;

insert into public.posts (id, calendar_id, title, date, status, description, content_type, reference_link,
                          internal_notes, reschedule_history, created_at, updated_at, approval, checklist, comments, attachments, time_entries)
select gen_random_uuid(), cal.id, 'Post '||n||' — '||to_char(dd.d,'MM/YYYY'), dd.d,
       (array['todo','done','published','rescheduled','deleted'])[1 + (n % 5)],
       repeat('Legenda com chamada, contexto da campanha e hashtags. ', 6),
       (array['reels','carrossel','estatico','story'])[1 + (n % 4)],
       'https://exemplo.com.br/ref/'||n, 'Observação interna da equipe.', '[]'::jsonb, dd.d, dd.d,
       '{"state":"pendente"}'::jsonb,
       '[{"id":"1","text":"Roteiro","done":true},{"id":"2","text":"Arte","done":true},{"id":"3","text":"Revisão","done":false}]'::jsonb,
       '[{"id":"1","author":"Equipe","text":"Ajustar a primeira frase do texto.","at":"2026-01-01T12:00:00Z"}]'::jsonb,
       '[{"id":"1","name":"arte-final.png","url":"https://exemplo.com.br/a/1","size":482000}]'::jsonb,
       '[{"id":"1","minutes":45,"who":"Equipe","at":"2026-01-01T12:00:00Z"}]'::jsonb
from public.calendars cal
cross join generate_series(0,35) m
cross join generate_series(1,16) n
cross join lateral (select (date_trunc('month', now()) - (m||' months')::interval + ((n)||' days')::interval)::date as d) dd;

insert into public.pauta_item (id, client_id, date, kind, title, channels, format, briefing, caption, pillar_id, funnel, owner, status, created_at, updated_at)
select gen_random_uuid(), c.id, (date_trunc('month', now()) - (m||' months')::interval + ((n)||' days')::interval)::date,
       'post', 'Pauta '||n, '["instagram"]'::jsonb, 'reels',
       repeat('Briefing da pauta com objetivo e referência. ', 4), repeat('Legenda sugerida. ', 3),
       'autoridade', (array['descoberta','interesse','conversao','fidelizacao'])[1 + (n % 4)], 'Equipe', (array['ideia','pronta'])[1 + (n % 2)], now(), now()
from public.clients c cross join generate_series(0,35) m cross join generate_series(1,16) n;

insert into public.finance_account (id, name, kind, initial_balance_cents, initial_balance_date, active, created_at)
values (gen_random_uuid(), 'Conta corrente', 'banco', 0, current_date - 1200, true, now());
insert into public.finance_category (id, name, nature, active)
select gen_random_uuid(), 'Categoria '||g, case when g % 2 = 0 then 'receita' else 'despesa' end, true from generate_series(1,8) g;

insert into public.finance_entry (id, nature, description, amount_cents, due_date, competence, status, account_id, category_id, client_id, method, document, note, origin, created_at)
select gen_random_uuid(), case when n % 3 = 0 then 'despesa' else 'receita' end,
       'Lançamento '||n||' de '||to_char(date_trunc('month', now()) - (m||' months')::interval,'MM/YYYY'),
       (50000 + n * 1700)::bigint,
       (date_trunc('month', now()) - (m||' months')::interval + ((n)||' days')::interval)::date,
       to_char(date_trunc('month', now()) - (m||' months')::interval, 'YYYY-MM'),
       'pendente', (select id from public.finance_account limit 1),
       (select id from public.finance_category where nature = case when n % 3 = 0 then 'despesa' else 'receita' end limit 1),
       (select id from public.clients limit 1), 'pix', 'DOC-'||n, null, 'manual', now()
from generate_series(0,35) m cross join generate_series(1,48) n;

insert into public.statement_line (id, account_id, key, date, description, amount_cents, status, created_at)
select gen_random_uuid(), (select id from public.finance_account limit 1), md5(m::text||'-'||n::text),
       (date_trunc('month', now()) - (m||' months')::interval + ((n % 28)||' days')::interval)::date,
       'PIX RECEBIDO CLIENTE '||n, (30000 + n * 900)::bigint, 'a_conferir', now()
from generate_series(0,35) m cross join generate_series(1,120) n;

insert into public.crm_deal (id, phase, stage_id, name, company, segment, city, origin, tags, recurring_cents, one_off_cents, probability, score, status, contacts, created_at, updated_at)
select gen_random_uuid(), 'oportunidade', 'qualificacao', 'Negócio '||g, 'Empresa '||g, 'varejo', 'São Paulo', 'indicacao',
       '["quente"]'::jsonb, 250000, 80000, 50, 60, 'aberto',
       ('[{"id":"1","name":"Responsável","email":"resp'||g||'@exemplo.com.br","phone":"11999999999","role":"socio"}]')::jsonb, now(), now()
from generate_series(1,220) g;

insert into public.crm_interaction (id, deal_id, kind, at, author, content, answered)
select gen_random_uuid(), d.id, 'nota', now() - ((n*7)||' days')::interval, 'Equipe',
       repeat('Registro da conversa com o cliente em potencial. ', 3), true
from public.crm_deal d cross join generate_series(1,5) n;

insert into public.crm_task (id, deal_id, title, due_on, note)
select gen_random_uuid(), d.id, 'Follow-up '||n, (now() + ((n*3)||' days')::interval)::date, null
from public.crm_deal d cross join generate_series(1,2) n;

insert into public.idea (id, text, client_id, tags, mentions, format, status, votes, used_by, created_by, created_at, updated_at)
select gen_random_uuid(), repeat('Ideia de conteúdo com gancho e formato sugerido. ', 3), null,
       '["tendencia"]'::jsonb, '[]'::jsonb, 'reels', 'nova', '[]'::jsonb, '[]'::jsonb, 'Equipe', now(), now()
from generate_series(1,600) g;

insert into public.script (id, post_id, kind, title, goal, audience, tone, cta, hashtags, caption, scenes, fields, status, version, created_at, updated_at)
select gen_random_uuid(), p.id, 'video', 'Roteiro de '||p.title, 'Gerar autoridade', 'Donos de loja', 'direto', 'Chame no direct', '#varejo',
       repeat('Legenda do roteiro. ', 4),
       '[{"id":"1","seconds":3,"shot":"Close no produto","voice":"Você sabia que...","text":"Gancho"},{"id":"2","seconds":8,"shot":"Plano médio","voice":"Explicação","text":"Desenvolvimento"},{"id":"3","seconds":5,"shot":"Final","voice":"CTA","text":"Chame no direct"}]'::jsonb,
       '[]'::jsonb, 'rascunho', 1, now(), now()
from (select id, title from public.posts order by date desc limit 400) p;

insert into public.briefing_form (id, title, description, questions, status, share_token, created_at, updated_at)
select gen_random_uuid(), 'Briefing '||g, 'Formulário de entrada',
       '[{"id":"1","label":"Objetivo","type":"texto_longo","required":true}]'::jsonb, 'ativo', encode(gen_random_bytes(16),'hex'), now(), now()
from generate_series(1,6) g;
insert into public.form_response (id, form_id, answers, respondent, at)
select gen_random_uuid(), f.id, '{"1":"Aumentar o alcance e as vendas no próximo trimestre."}'::jsonb, 'cliente@exemplo.com.br', now()
from public.briefing_form f cross join generate_series(1,40) n;

insert into public.proposal (id, number, title, client_id, lead_name, valid_until, status, link_id, items, views, version, created_at, updated_at)
select gen_random_uuid(), 'P-'||lpad(g::text,4,'0'), 'Proposta '||g, null, 'Empresa '||g, (now()+interval '30 days')::date, 'rascunho',
       encode(gen_random_bytes(12),'hex'),
       '[{"id":"1","name":"Gestão de redes","qty":1,"unit_cents":250000,"recurring":true}]'::jsonb, '[]'::jsonb, 1, now(), now()
from generate_series(1,200) g;

set session_replication_role = origin;
analyze;
