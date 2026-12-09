-- Майданчик продажу кролів, крок 1: таблиця оголошень і правила доступу.
-- Гості бачать активні оголошення; виставляти можуть лише власники платної
-- підписки (paid, founder, vip). Скрипт можна запускати повторно.

begin;

create table if not exists public.market_listings (
  id          uuid primary key default gen_random_uuid(),
  seller_id   uuid not null default auth.uid()
              references auth.users (id) on delete cascade,
  rabbit_id   uuid references public.rabbits (id) on delete set null,
  -- копія даних з картки: гість не має доступу до таблиці rabbits
  breed       text not null check (char_length(breed) between 1 and 80),
  gender      text not null check (gender in ('male', 'female')),
  birth_date  date,
  photo_path  text,
  price       integer not null check (price between 1 and 1000000),
  region      text not null check (char_length(region) between 2 and 60),
  description text not null default '' check (char_length(description) <= 1000),
  contact     text not null check (char_length(contact) between 5 and 100),
  status      text not null default 'active'
              check (status in ('active', 'sold', 'hidden')),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '30 days'
);

-- один кріль — одне активне оголошення
create unique index if not exists market_listings_one_active_per_rabbit
  on public.market_listings (rabbit_id) where status = 'active';
create index if not exists market_listings_seller_idx
  on public.market_listings (seller_id);

-- Службові функції у схемі, недоступній через API
create schema if not exists app_private;
grant usage on schema app_private to anon, authenticated;

create or replace function app_private.can_sell(uid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = uid
      and p.plan_type in ('paid', 'founder', 'vip')
      and (p.access_until is null or p.access_until > now())
  );
$$;

create or replace function app_private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;

-- Захист від обходу: терміни, приховані адміном оголошення, ліміт 10
create or replace function app_private.market_listings_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.expires_at := now() + interval '30 days';
    if new.status <> 'active' then
      raise exception 'Нове оголошення має бути активним';
    end if;
  elsif auth.uid() is not null and not app_private.is_admin() then
    new.seller_id  := old.seller_id;
    new.created_at := old.created_at;
    new.expires_at := old.expires_at;
    if old.status = 'hidden' and new.status <> 'hidden' then
      raise exception 'Оголошення приховане адміністратором';
    end if;
  end if;

  if new.status = 'active'
     and (tg_op = 'INSERT' or old.status <> 'active') then
    perform pg_advisory_xact_lock(hashtext(new.seller_id::text));
    if (select count(*) from public.market_listings m
        where m.seller_id = new.seller_id
          and m.status = 'active' and m.expires_at > now()) >= 10 then
      raise exception 'Можна мати не більше 10 активних оголошень';
    end if;
  end if;

  -- прострочене активне оголошення не має блокувати нове для того ж кроля
  if tg_op = 'INSERT' and new.rabbit_id is not null then
    delete from public.market_listings m
    where m.rabbit_id = new.rabbit_id and m.seller_id = new.seller_id
      and m.status = 'active' and m.expires_at <= now();
  end if;

  return new;
end;
$$;

drop trigger if exists market_listings_guard on public.market_listings;
create trigger market_listings_guard
  before insert or update on public.market_listings
  for each row execute function app_private.market_listings_guard();

alter table public.market_listings enable row level security;

-- Колонку contact напряму не читає ніхто: лише через get_listing_contact()
revoke all on public.market_listings from anon, authenticated;
grant select (id, seller_id, rabbit_id, breed, gender, birth_date, photo_path,
              price, region, description, status, created_at, expires_at)
  on public.market_listings to anon, authenticated;
grant insert (rabbit_id, breed, gender, birth_date, photo_path, price, region,
              description, contact)
  on public.market_listings to authenticated;
grant update (price, region, description, contact, status)
  on public.market_listings to authenticated;
grant delete on public.market_listings to authenticated;

drop policy if exists "market public read" on public.market_listings;
create policy "market public read" on public.market_listings
  for select to anon, authenticated
  using (status = 'active' and expires_at > now()
         and app_private.can_sell(seller_id));

drop policy if exists "market read own or admin" on public.market_listings;
create policy "market read own or admin" on public.market_listings
  for select to authenticated
  using (seller_id = auth.uid() or app_private.is_admin());

drop policy if exists "market insert subscriber" on public.market_listings;
create policy "market insert subscriber" on public.market_listings
  for insert to authenticated
  with check (
    seller_id = auth.uid()
    and app_private.can_sell(auth.uid())
    and exists (select 1 from public.rabbits r
                where r.id = rabbit_id and r.user_id = auth.uid())
    and (photo_path is null
         or split_part(photo_path, '/', 1) = auth.uid()::text)
  );

drop policy if exists "market update own or admin" on public.market_listings;
create policy "market update own or admin" on public.market_listings
  for update to authenticated
  using (seller_id = auth.uid() or app_private.is_admin())
  with check (seller_id = auth.uid() or app_private.is_admin());

drop policy if exists "market delete own or admin" on public.market_listings;
create policy "market delete own or admin" on public.market_listings
  for delete to authenticated
  using (seller_id = auth.uid() or app_private.is_admin());

-- Контакт видається по одному, після кнопки «Показати контакт»
create or replace function public.get_listing_contact(listing_id uuid)
returns text language sql stable security definer set search_path = '' as $$
  select m.contact from public.market_listings m
  where m.id = listing_id
    and (
      (m.status = 'active' and m.expires_at > now()
       and app_private.can_sell(m.seller_id))
      or m.seller_id = auth.uid()
      or app_private.is_admin()
    );
$$;

revoke all on function public.get_listing_contact(uuid) from public;
grant execute on function public.get_listing_contact(uuid) to anon, authenticated;

commit;
