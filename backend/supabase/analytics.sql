-- Run once in the Supabase SQL editor. No visitor identifiers or raw referrer URLs are stored.
create table if not exists public.tool_analytics_daily (
  tool_slug text not null check (tool_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  event_date date not null default current_date,
  views bigint not null default 0 check (views >= 0),
  primary key (tool_slug, event_date)
);

create table if not exists public.tool_referrer_daily (
  tool_slug text not null check (tool_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  event_date date not null default current_date,
  referrer_domain text not null check (char_length(referrer_domain) between 1 and 253),
  views bigint not null default 0 check (views >= 0),
  primary key (tool_slug, event_date, referrer_domain)
);

alter table public.tool_analytics_daily enable row level security;
alter table public.tool_referrer_daily enable row level security;

create or replace function public.record_tool_page_view(p_tool_slug text, p_referrer_domain text)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.tool_analytics_daily as existing_views (tool_slug, event_date, views)
  values (p_tool_slug, current_date, 1)
  on conflict (tool_slug, event_date)
  do update set views = existing_views.views + 1;

  insert into public.tool_referrer_daily as existing_source (tool_slug, event_date, referrer_domain, views)
  values (p_tool_slug, current_date, p_referrer_domain, 1)
  on conflict (tool_slug, event_date, referrer_domain)
  do update set views = existing_source.views + 1;
end;
$$;

create or replace function public.get_tool_analytics(p_since date)
returns table (
  tool_slug text,
  total_views bigint,
  period_views bigint,
  daily_views jsonb,
  sources jsonb
)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with totals as (
    select
      d.tool_slug,
      sum(d.views)::bigint as total_views,
      coalesce(sum(d.views) filter (where d.event_date >= p_since), 0)::bigint as period_views,
      coalesce(
        jsonb_agg(jsonb_build_object('date', d.event_date::text, 'views', d.views) order by d.event_date)
          filter (where d.event_date >= p_since),
        '[]'::jsonb
      ) as daily_views
    from public.tool_analytics_daily d
    group by d.tool_slug
  ),
  traffic as (
    select
      source_totals.tool_slug,
      jsonb_agg(jsonb_build_object('domain', source_totals.referrer_domain, 'views', source_totals.views) order by source_totals.views desc) as sources
    from (
      select tool_slug, referrer_domain, sum(views)::bigint as views
      from public.tool_referrer_daily
      where event_date >= p_since
      group by tool_slug, referrer_domain
    ) source_totals
    group by source_totals.tool_slug
  )
  select
    totals.tool_slug,
    totals.total_views,
    totals.period_views,
    totals.daily_views,
    coalesce(traffic.sources, '[]'::jsonb)
  from totals
  left join traffic on traffic.tool_slug = totals.tool_slug;
$$;

revoke all on public.tool_analytics_daily from public, anon, authenticated;
revoke all on public.tool_referrer_daily from public, anon, authenticated;
revoke all on function public.record_tool_page_view(text, text) from public, anon, authenticated;
revoke all on function public.get_tool_analytics(date) from public, anon, authenticated;
grant execute on function public.record_tool_page_view(text, text) to service_role;
grant execute on function public.get_tool_analytics(date) to service_role;
