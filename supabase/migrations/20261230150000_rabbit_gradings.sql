-- Бонітування кролів: історія оцінок у кабінеті.
-- Додано нову таблицю; наявні таблиці не змінюються.

create table if not exists public.rabbit_gradings (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  rabbit_id      uuid references public.rabbits (id) on delete set null,
  rabbit_name    text,
  graded_at      date not null,
  age_months     integer not null check (age_months >= 0),
  breed_group    text,
  purebred       boolean not null default false,
  live_weight_kg numeric(6,2) check (live_weight_kg > 0),
  body_defects   smallint not null default 0 check (body_defects between 0 and 2),
  has_vada       boolean not null default false,
  -- оцінки: 4 = еліта, 3 = I, 2 = II, 1 = III, 0 = нижче III; null = не оцінювалось
  fur_score      smallint check (fur_score between 0 and 4),
  color_score    smallint check (color_score between 0 and 4),
  down_grams     integer check (down_grams >= 0),
  result         text not null
                 check (result in ('elite', 'first', 'second', 'third', 'none', 'cull')),
  preliminary    boolean not null default false,
  notes          text,
  created_at     timestamptz not null default now()
);

create index if not exists rabbit_gradings_user_idx
  on public.rabbit_gradings (user_id, graded_at desc);

alter table public.rabbit_gradings enable row level security;

drop policy if exists rabbit_gradings_own on public.rabbit_gradings;
create policy rabbit_gradings_own on public.rabbit_gradings
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.rabbit_gradings from anon;
grant select, insert, update, delete on public.rabbit_gradings to authenticated;
