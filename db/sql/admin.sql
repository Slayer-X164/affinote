-- Apply once to a checkout-enabled database. Browser roles never write catalog or roles.
begin;
create table if not exists public.store_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.admin_activity (
  id uuid primary key default gen_random_uuid(),
  actor uuid not null references public.users(id),
  action text not null,
  reference text not null,
  revision jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.store_visits (
  day date not null default ((now() at time zone 'Asia/Kolkata')::date),
  visit uuid not null,
  template text not null,
  source text not null,
  primary key(day,visit,template)
);
alter table public.store_config enable row level security;
alter table public.admin_activity enable row level security;
alter table public.store_visits enable row level security;
revoke all on public.store_config,public.admin_activity,public.store_visits from public,anon,authenticated;
revoke insert,update,delete,truncate,references,trigger on public.templates, public.users from public,anon,authenticated;
commit;
