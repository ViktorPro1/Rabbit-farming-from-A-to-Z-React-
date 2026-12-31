-- Падіж у відгодівлі та жива маса при забої

-- 1) Загальна жива маса забитих, кг (порожньо = не зважували)
alter table public.fattening
  add column if not exists live_weight_kg numeric(8,3);
alter table public.fattening
  drop constraint if exists fattening_live_weight_check;
alter table public.fattening
  add constraint fattening_live_weight_check
  check (live_weight_kg is null or live_weight_kg > 0);

-- 2) Журнал падежу
create table if not exists public.fattening_deaths (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  cage_number text not null,
  males       integer not null default 0 check (males >= 0),
  females     integer not null default 0 check (females >= 0),
  unknown     integer not null default 0 check (unknown >= 0),
  died_at     date not null,
  weight_kg   numeric(8,3) check (weight_kg is null or weight_kg > 0),
  cause       text,
  created_at  timestamptz not null default now(),
  check (males + females + unknown > 0)
);

create index if not exists fattening_deaths_user_idx
  on public.fattening_deaths (user_id, died_at desc);

alter table public.fattening_deaths enable row level security;

drop policy if exists fattening_deaths_own on public.fattening_deaths;
create policy fattening_deaths_own on public.fattening_deaths
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.fattening_deaths from anon, authenticated;
grant select, insert, update, delete on public.fattening_deaths to authenticated;
