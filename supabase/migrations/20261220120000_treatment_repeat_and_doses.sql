-- Повторення лікування (вмикає господар) та журнал фактичних прийомів.
-- Крок 1 з 4: тільки база даних. Існуючі записи не змінюються:
-- repeat_enabled для них false, тобто поведінка та сама, що й раніше.

begin;

-- 1. Налаштування повтору в самому записі лікування
alter table public.treatments
  add column if not exists repeat_enabled boolean not null default false,
  add column if not exists repeat_every_days integer,
  add column if not exists repeat_until date;

alter table public.treatments
  drop constraint if exists treatments_repeat_every_days_check;
alter table public.treatments
  add constraint treatments_repeat_every_days_check
  check (repeat_every_days is null or repeat_every_days between 1 and 365);

comment on column public.treatments.repeat_enabled is
  'Господар сам вмикає повторення. false - разовий запис (поведінка за замовчуванням).';
comment on column public.treatments.repeat_every_days is
  'Через скільки днів повторювати, коли repeat_enabled = true (наприклад, 7 для щотижня).';
comment on column public.treatments.repeat_until is
  'Необов''язково: після цієї дати повтор припиняється.';

-- 2. Журнал фактичних прийомів ("Дав").
-- Тип treatment_id беремо з реального типу treatments.id (uuid або bigint),
-- щоб зовнішній ключ точно створився.
do $$
declare
  id_type text;
begin
  select format_type(a.atttypid, a.atttypmod) into id_type
  from pg_attribute a
  where a.attrelid = 'public.treatments'::regclass
    and a.attname = 'id' and not a.attisdropped;

  execute format($f$
    create table if not exists public.treatment_doses (
      id           uuid primary key default gen_random_uuid(),
      treatment_id %s not null
                   references public.treatments (id) on delete cascade,
      user_id      uuid not null default auth.uid()
                   references auth.users (id) on delete cascade,
      given_date   date not null,
      planned_date date,
      note         text check (note is null or char_length(note) <= 300),
      created_at   timestamptz not null default now(),
      -- друге натискання "Дав" за той самий день не створює дубль
      unique (treatment_id, given_date)
    )$f$, id_type);
end $$;

create index if not exists treatment_doses_user_idx
  on public.treatment_doses (user_id, given_date desc);

comment on table public.treatment_doses is
  'Журнал фактичних прийомів препарату: коли господар натиснув "Дав".';

-- 3. Доступ тільки власнику
alter table public.treatment_doses enable row level security;

revoke all on public.treatment_doses from anon;
grant select, insert, delete on public.treatment_doses to authenticated;

drop policy if exists "doses read own" on public.treatment_doses;
create policy "doses read own" on public.treatment_doses
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "doses insert own" on public.treatment_doses;
create policy "doses insert own" on public.treatment_doses
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.treatments t
                where t.id = treatment_id and t.user_id = auth.uid())
  );

drop policy if exists "doses delete own" on public.treatment_doses;
create policy "doses delete own" on public.treatment_doses
  for delete to authenticated
  using (user_id = auth.uid());

commit;
