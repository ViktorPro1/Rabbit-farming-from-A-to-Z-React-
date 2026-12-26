-- Журнал переміщень кролів між клітками.
-- Записи створює тригер: коли в картці кроля змінюється номер клітки.

create table if not exists public.cage_moves (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  rabbit_id   uuid references public.rabbits (id) on delete set null,
  rabbit_name text,
  from_cage   text,
  to_cage     text,
  moved_at    timestamptz not null default now()
);

create index if not exists cage_moves_user_idx
  on public.cage_moves (user_id, moved_at desc);

alter table public.cage_moves enable row level security;

-- Користувач лише читає власний журнал; додає записи тільки тригер
drop policy if exists cage_moves_select_own on public.cage_moves;
create policy cage_moves_select_own on public.cage_moves
  for select to authenticated
  using (auth.uid() = user_id);

revoke all on public.cage_moves from anon, authenticated;
grant select on public.cage_moves to authenticated;

create or replace function public.log_cage_move()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(trim(old.cage_number), '') is distinct from coalesce(trim(new.cage_number), '') then
    insert into public.cage_moves (user_id, rabbit_id, rabbit_name, from_cage, to_cage)
    values (new.user_id, new.id, new.name,
            nullif(trim(old.cage_number), ''), nullif(trim(new.cage_number), ''));
  end if;
  return new;
end;
$$;

revoke all on function public.log_cage_move() from public, anon, authenticated;

drop trigger if exists rabbits_log_cage_move on public.rabbits;
create trigger rabbits_log_cage_move
  after update of cage_number on public.rabbits
  for each row execute function public.log_cage_move();
