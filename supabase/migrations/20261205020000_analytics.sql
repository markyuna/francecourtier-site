-- France Courtier — analytics d'audience « maison », sans cookie.
--
-- • Aucune donnée personnelle : le visiteur est identifié par un hash
--   HMAC(ip + user-agent + jour) calculé côté serveur et renouvelé chaque
--   jour (impossible de suivre quelqu'un d'un jour à l'autre).
-- • Rien n'est stocké sur l'appareil du visiteur → exemption de
--   consentement CNIL pour la mesure d'audience.
-- • Conservation limitée à 13 mois (purge automatique).
-- • Toutes les écritures/lectures passent par deux fonctions SQL appelées
--   côté serveur avec la clé secrète : analytics_track() et analytics_report().
--
-- Idempotent : peut être relancé sans erreur.

-- ── Tables ───────────────────────────────────────────────────────────
create table if not exists public.analytics_sessions (
  id            uuid primary key default gen_random_uuid(),
  visitor_hash  text not null check (visitor_hash ~ '^[0-9a-f]{32}$'),
  started_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  entry_path    text not null check (char_length(entry_path) <= 512),
  exit_path     text not null check (char_length(exit_path) <= 512),
  pageviews     integer not null default 0 check (pageviews >= 0),
  events        integer not null default 0 check (events >= 0),
  duration_ms   integer not null default 0 check (duration_ms >= 0),
  converted     boolean not null default false,
  channel       text not null default 'direct'
                  check (channel in ('direct', 'organic', 'paid', 'social', 'email', 'referral')),
  referrer_host text check (char_length(referrer_host) <= 255),
  utm_source    text check (char_length(utm_source) <= 120),
  utm_medium    text check (char_length(utm_medium) <= 120),
  utm_campaign  text check (char_length(utm_campaign) <= 120),
  country       text check (char_length(country) <= 2),
  region        text check (char_length(region) <= 64),
  city          text check (char_length(city) <= 120),
  device        text not null default 'desktop' check (device in ('desktop', 'mobile', 'tablet')),
  browser       text check (char_length(browser) <= 32),
  os            text check (char_length(os) <= 32),
  screen_width  integer check (screen_width between 0 and 20000),
  language      text check (char_length(language) <= 16)
);

create index if not exists analytics_sessions_started_at_idx on public.analytics_sessions (started_at);
create index if not exists analytics_sessions_visitor_idx on public.analytics_sessions (visitor_hash, last_seen_at desc);

create table if not exists public.analytics_events (
  id           bigint generated always as identity primary key,
  session_id   uuid not null references public.analytics_sessions (id) on delete cascade,
  created_at   timestamptz not null default now(),
  type         text not null check (type in ('pageview', 'event')),
  name         text not null check (name ~ '^[a-z][a-z0-9_]{0,63}$'),
  path         text not null check (char_length(path) <= 512),
  pageview_id  uuid,
  duration_ms  integer check (duration_ms between 0 and 1800000),
  scroll_depth smallint check (scroll_depth between 0 and 100),
  props        jsonb check (props is null or pg_column_size(props) <= 2048)
);

create index if not exists analytics_events_created_at_idx on public.analytics_events (created_at);
create index if not exists analytics_events_session_idx on public.analytics_events (session_id);
create unique index if not exists analytics_events_pageview_idx
  on public.analytics_events (pageview_id) where type = 'pageview';

-- RLS sans policy : seul service_role (côté serveur) y accède.
alter table public.analytics_sessions enable row level security;
alter table public.analytics_events enable row level security;
grant all on public.analytics_sessions, public.analytics_events to service_role;

-- ── Écriture : un seul point d'entrée ────────────────────────────────
-- p = {
--   kind: 'pageview' | 'engagement' | 'event',
--   visitor_hash, path, pageview_id?, name?, props?,
--   duration_ms?, scroll_depth?,               -- engagement
--   channel?, referrer_host?, utm_source?, utm_medium?, utm_campaign?,
--   country?, region?, city?, device?, browser?, os?, screen_width?, language?
-- }
create or replace function public.analytics_track(p jsonb)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_session   public.analytics_sessions%rowtype;
  v_kind      text := p->>'kind';
  v_path      text := left(coalesce(nullif(p->>'path', ''), '/'), 512);
  v_pv        uuid := nullif(p->>'pageview_id', '')::uuid;
  v_prev_ms   integer;
  v_new_ms    integer;
  v_name      text;
begin
  if v_kind not in ('pageview', 'engagement', 'event') then
    raise exception 'invalid kind %', v_kind;
  end if;

  -- Engagement : met à jour la durée / le scroll d'une page vue existante.
  if v_kind = 'engagement' then
    v_new_ms := least(greatest(coalesce((p->>'duration_ms')::integer, 0), 0), 1800000);

    select e.duration_ms into v_prev_ms
      from public.analytics_events e
     where e.pageview_id = v_pv and e.type = 'pageview'
     for update;

    if not found then
      return;
    end if;

    update public.analytics_events e
       set duration_ms  = greatest(coalesce(e.duration_ms, 0), v_new_ms),
           scroll_depth = greatest(coalesce(e.scroll_depth, 0),
                                   least(greatest(coalesce((p->>'scroll_depth')::integer, 0), 0), 100))
     where e.pageview_id = v_pv and e.type = 'pageview';

    update public.analytics_sessions s
       set duration_ms  = s.duration_ms + greatest(v_new_ms - coalesce(v_prev_ms, 0), 0),
           last_seen_at = greatest(s.last_seen_at, now())
     where s.id = (select session_id from public.analytics_events
                    where pageview_id = v_pv and type = 'pageview');
    return;
  end if;

  -- Session courante du visiteur (30 min d'inactivité = nouvelle session).
  select * into v_session
    from public.analytics_sessions s
   where s.visitor_hash = p->>'visitor_hash'
     and s.last_seen_at > now() - interval '30 minutes'
   order by s.last_seen_at desc
   limit 1
   for update;

  if not found then
    -- Un événement seul (sans page vue) n'ouvre pas de session.
    if v_kind <> 'pageview' then
      return;
    end if;

    insert into public.analytics_sessions (
      visitor_hash, entry_path, exit_path, channel, referrer_host,
      utm_source, utm_medium, utm_campaign, country, region, city,
      device, browser, os, screen_width, language)
    values (
      p->>'visitor_hash', v_path, v_path,
      coalesce(nullif(p->>'channel', ''), 'direct'),
      left(nullif(p->>'referrer_host', ''), 255),
      left(nullif(p->>'utm_source', ''), 120),
      left(nullif(p->>'utm_medium', ''), 120),
      left(nullif(p->>'utm_campaign', ''), 120),
      left(nullif(p->>'country', ''), 2),
      left(nullif(p->>'region', ''), 64),
      left(nullif(p->>'city', ''), 120),
      coalesce(nullif(p->>'device', ''), 'desktop'),
      left(nullif(p->>'browser', ''), 32),
      left(nullif(p->>'os', ''), 32),
      nullif(p->>'screen_width', '')::integer,
      left(nullif(p->>'language', ''), 16))
    returning * into v_session;

    -- Purge opportuniste (≈ 1 nouvelle session sur 200) : conservation 13 mois.
    if random() < 0.005 then
      delete from public.analytics_sessions where started_at < now() - interval '13 months';
    end if;
  end if;

  if v_kind = 'pageview' then
    insert into public.analytics_events (session_id, type, name, path, pageview_id)
    values (v_session.id, 'pageview', 'pageview', v_path, v_pv)
    on conflict (pageview_id) where type = 'pageview' do nothing;

    if found then
      update public.analytics_sessions
         set pageviews = pageviews + 1, exit_path = v_path, last_seen_at = now()
       where id = v_session.id;
    end if;
    return;
  end if;

  -- Événement personnalisé.
  v_name := p->>'name';
  insert into public.analytics_events (session_id, type, name, path, props)
  values (v_session.id, 'event', v_name, v_path, p->'props');

  update public.analytics_sessions
     set events = events + 1,
         last_seen_at = now(),
         converted = converted or v_name in ('devis_submit', 'contact_submit')
   where id = v_session.id;
end;
$$;

-- ── Temps réel : visiteurs actifs sur les 5 dernières minutes ───────
create or replace function public.analytics_realtime()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select jsonb_build_object(
    'visitors', (select count(distinct visitor_hash) from public.analytics_sessions
                  where last_seen_at > now() - interval '5 minutes'),
    'pages', (select coalesce(jsonb_agg(r order by r.visitors desc), '[]'::jsonb) from (
                select exit_path as path, count(distinct visitor_hash) as visitors
                  from public.analytics_sessions
                 where last_seen_at > now() - interval '5 minutes'
                 group by exit_path order by visitors desc limit 5) r),
    'at', now()
  );
$$;

-- ── Lecture : tout le rapport en un seul aller-retour ───────────────
create or replace function public.analytics_report(
  p_from timestamptz,
  p_to   timestamptz,
  p_tz   text default 'Europe/Paris'
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_len    interval := p_to - p_from;
  v_bucket text := case when p_to - p_from <= interval '2 days' then 'hour' else 'day' end;
  v_step   interval := case when p_to - p_from <= interval '2 days' then interval '1 hour' else interval '1 day' end;
  v_result jsonb;
begin
  with
  s as (
    select * from public.analytics_sessions
     where started_at >= p_from and started_at < p_to
  ),
  e as (
    select ev.* from public.analytics_events ev
      join s on s.id = ev.session_id
  ),
  prev_s as (
    select * from public.analytics_sessions
     where started_at >= p_from - v_len and started_at < p_from
  ),
  prev_e as (
    select ev.* from public.analytics_events ev
      join prev_s on prev_s.id = ev.session_id
  ),
  -- Session « engagée » (définition GA4) : ≥ 10 s, ≥ 2 pages ou conversion.
  kpis as (
    select jsonb_build_object(
      'visitors',          (select count(distinct visitor_hash) from s),
      'sessions',          (select count(*) from s),
      'pageviews',         (select coalesce(sum(pageviews), 0) from s),
      'avg_duration_ms',   (select coalesce(round(avg(duration_ms)), 0) from s),
      'bounce_rate',       (select case when count(*) = 0 then 0 else
                              round(100.0 * count(*) filter (
                                where duration_ms < 10000 and pageviews < 2 and not converted
                              ) / count(*), 1) end from s),
      'pages_per_session', (select case when count(*) = 0 then 0 else round(sum(pageviews)::numeric / count(*), 2) end from s),
      'conversions',       (select count(*) from s where converted),
      'conversion_rate',   (select case when count(*) = 0 then 0 else round(100.0 * count(*) filter (where converted) / count(*), 2) end from s),
      'devis_submits',     (select count(*) from e where type = 'event' and name = 'devis_submit'),
      'contact_submits',   (select count(*) from e where type = 'event' and name = 'contact_submit'),
      'phone_clicks',      (select count(*) from e where type = 'event' and name = 'click_phone'),
      'email_clicks',      (select count(*) from e where type = 'event' and name = 'click_email')
    ) as v
  ),
  prev_kpis as (
    select jsonb_build_object(
      'visitors',          (select count(distinct visitor_hash) from prev_s),
      'sessions',          (select count(*) from prev_s),
      'pageviews',         (select coalesce(sum(pageviews), 0) from prev_s),
      'avg_duration_ms',   (select coalesce(round(avg(duration_ms)), 0) from prev_s),
      'bounce_rate',       (select case when count(*) = 0 then 0 else
                              round(100.0 * count(*) filter (
                                where duration_ms < 10000 and pageviews < 2 and not converted
                              ) / count(*), 1) end from prev_s),
      'pages_per_session', (select case when count(*) = 0 then 0 else round(sum(pageviews)::numeric / count(*), 2) end from prev_s),
      'conversions',       (select count(*) from prev_s where converted),
      'conversion_rate',   (select case when count(*) = 0 then 0 else round(100.0 * count(*) filter (where converted) / count(*), 2) end from prev_s),
      'devis_submits',     (select count(*) from prev_e where type = 'event' and name = 'devis_submit'),
      'contact_submits',   (select count(*) from prev_e where type = 'event' and name = 'contact_submit'),
      'phone_clicks',      (select count(*) from prev_e where type = 'event' and name = 'click_phone'),
      'email_clicks',      (select count(*) from prev_e where type = 'event' and name = 'click_email')
    ) as v
  ),
  buckets as (
    select generate_series(
      date_trunc(v_bucket, p_from at time zone p_tz),
      date_trunc(v_bucket, (p_to - interval '1 second') at time zone p_tz),
      v_step
    ) as t
  ),
  series as (
    select coalesce(jsonb_agg(jsonb_build_object(
             't', to_char(b.t, 'YYYY-MM-DD"T"HH24:MI:SS'),
             'visitors',    coalesce(x.visitors, 0),
             'sessions',    coalesce(x.sessions, 0),
             'pageviews',   coalesce(x.pageviews, 0),
             'conversions', coalesce(x.conversions, 0)
           ) order by b.t), '[]'::jsonb) as v
      from buckets b
      left join (
        select date_trunc(v_bucket, started_at at time zone p_tz) as t,
               count(distinct visitor_hash) as visitors,
               count(*) as sessions,
               sum(pageviews) as pageviews,
               count(*) filter (where converted) as conversions
          from s group by 1
      ) x on x.t = b.t
  ),
  top_pages as (
    select coalesce(jsonb_agg(r order by r.views desc), '[]'::jsonb) as v from (
      select e.path,
             count(*) as views,
             count(distinct s.visitor_hash) as visitors,
             coalesce(round(avg(e.duration_ms)), 0) as avg_duration_ms,
             coalesce(round(avg(e.scroll_depth)), 0) as avg_scroll
        from e join s on s.id = e.session_id
       where e.type = 'pageview'
       group by e.path order by views desc limit 15
    ) r
  ),
  entry_pages as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select entry_path as path, count(*) as sessions,
             round(100.0 * count(*) filter (where duration_ms < 10000 and pageviews < 2 and not converted) / count(*), 1) as bounce_rate,
             count(*) filter (where converted) as conversions
        from s group by entry_path order by sessions desc limit 10
    ) r
  ),
  exit_pages as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select exit_path as path, count(*) as sessions
        from s group by exit_path order by sessions desc limit 10
    ) r
  ),
  channels as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select channel, count(*) as sessions, count(distinct visitor_hash) as visitors,
             count(*) filter (where converted) as conversions
        from s group by channel
    ) r
  ),
  referrers as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select referrer_host as host, count(*) as sessions, count(*) filter (where converted) as conversions
        from s where referrer_host is not null
       group by referrer_host order by sessions desc limit 10
    ) r
  ),
  campaigns as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select utm_source as source, utm_medium as medium, utm_campaign as campaign,
             count(*) as sessions, count(*) filter (where converted) as conversions
        from s where utm_source is not null or utm_campaign is not null
       group by 1, 2, 3 order by sessions desc limit 10
    ) r
  ),
  countries as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select coalesce(country, '??') as country, count(*) as sessions, count(distinct visitor_hash) as visitors
        from s group by 1 order by sessions desc limit 10
    ) r
  ),
  cities as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select city, country, count(*) as sessions
        from s where city is not null
       group by city, country order by sessions desc limit 10
    ) r
  ),
  devices as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select device as name, count(*) as sessions from s group by device
    ) r
  ),
  browsers as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select coalesce(browser, 'Autre') as name, count(*) as sessions from s group by 1 order by sessions desc limit 6
    ) r
  ),
  oses as (
    select coalesce(jsonb_agg(r order by r.sessions desc), '[]'::jsonb) as v from (
      select coalesce(os, 'Autre') as name, count(*) as sessions from s group by 1 order by sessions desc limit 6
    ) r
  ),
  -- Entonnoir du formulaire /devis : sessions distinctes à chaque étape.
  funnel as (
    select jsonb_build_array(
      jsonb_build_object('step', 'visit',  'sessions', (select count(distinct session_id) from e where type = 'pageview' and path = '/devis')),
      jsonb_build_object('step', 'step_2', 'sessions', (select count(distinct session_id) from e where type = 'event' and name = 'devis_step' and (case when props->>'step' ~ '^[0-9]{1,2}$' then (props->>'step')::int end) >= 2)),
      jsonb_build_object('step', 'step_3', 'sessions', (select count(distinct session_id) from e where type = 'event' and name = 'devis_step' and (case when props->>'step' ~ '^[0-9]{1,2}$' then (props->>'step')::int end) >= 3)),
      jsonb_build_object('step', 'step_4', 'sessions', (select count(distinct session_id) from e where type = 'event' and name = 'devis_step' and (case when props->>'step' ~ '^[0-9]{1,2}$' then (props->>'step')::int end) >= 4)),
      jsonb_build_object('step', 'submit', 'sessions', (select count(distinct session_id) from e where type = 'event' and name = 'devis_submit'))
    ) as v
  ),
  events_tbl as (
    select coalesce(jsonb_agg(r order by r.count desc), '[]'::jsonb) as v from (
      select name, count(*) as count, count(distinct session_id) as sessions
        from e where type = 'event' and name <> 'web_vital'
       group by name order by count desc limit 15
    ) r
  ),
  cta as (
    select coalesce(jsonb_agg(r order by r.clicks desc), '[]'::jsonb) as v from (
      select path, count(*) as clicks
        from e where type = 'event' and name = 'cta_devis'
       group by path order by clicks desc limit 10
    ) r
  ),
  heatmap as (
    select coalesce(jsonb_agg(jsonb_build_object('dow', dow, 'hour', hour, 'sessions', n)), '[]'::jsonb) as v from (
      select extract(isodow from started_at at time zone p_tz)::int as dow,
             extract(hour from started_at at time zone p_tz)::int as hour,
             count(*) as n
        from s group by 1, 2
    ) r
  ),
  -- Core Web Vitals : 75e centile (référence Google) + part « good ».
  vitals as (
    select coalesce(jsonb_agg(r order by r.metric), '[]'::jsonb) as v from (
      select props->>'metric' as metric,
             count(*) as samples,
             round((percentile_cont(0.75) within group (order by (props->>'value')::numeric))::numeric, 3) as p75,
             round(100.0 * count(*) filter (where props->>'rating' = 'good') / count(*), 1) as good_pct,
             round(100.0 * count(*) filter (where props->>'rating' = 'needs-improvement') / count(*), 1) as ni_pct,
             round(100.0 * count(*) filter (where props->>'rating' = 'poor') / count(*), 1) as poor_pct
        from e
       where type = 'event' and name = 'web_vital'
         and props->>'metric' in ('LCP', 'INP', 'CLS', 'FCP', 'TTFB')
         and jsonb_typeof(props->'value') = 'number'
       group by 1
    ) r
  ),
  realtime as (
    select public.analytics_realtime() as v
  )
  select jsonb_build_object(
    'range',       jsonb_build_object('from', p_from, 'to', p_to, 'bucket', v_bucket, 'tz', p_tz),
    'kpis',        (select v from kpis),
    'prev_kpis',   (select v from prev_kpis),
    'series',      (select v from series),
    'top_pages',   (select v from top_pages),
    'entry_pages', (select v from entry_pages),
    'exit_pages',  (select v from exit_pages),
    'channels',    (select v from channels),
    'referrers',   (select v from referrers),
    'campaigns',   (select v from campaigns),
    'countries',   (select v from countries),
    'cities',      (select v from cities),
    'devices',     (select v from devices),
    'browsers',    (select v from browsers),
    'os',          (select v from oses),
    'funnel',      (select v from funnel),
    'events',      (select v from events_tbl),
    'cta',         (select v from cta),
    'heatmap',     (select v from heatmap),
    'vitals',      (select v from vitals),
    'realtime',    (select v from realtime)
  ) into v_result;

  return v_result;
end;
$$;

-- Les fonctions ne sont appelables que côté serveur (clé secrète).
revoke all on function public.analytics_track(jsonb) from public, anon, authenticated;
revoke all on function public.analytics_report(timestamptz, timestamptz, text) from public, anon, authenticated;
revoke all on function public.analytics_realtime() from public, anon, authenticated;
grant execute on function public.analytics_realtime() to service_role;
grant execute on function public.analytics_track(jsonb) to service_role;
grant execute on function public.analytics_report(timestamptz, timestamptz, text) to service_role;
