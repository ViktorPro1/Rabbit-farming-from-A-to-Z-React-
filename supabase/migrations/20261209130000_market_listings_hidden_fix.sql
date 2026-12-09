-- Виправлення до кроку 1: приховане адміністратором оголошення продавець
-- не може видалити й виставити того самого кроля знову.

begin;

drop policy if exists "market delete own or admin" on public.market_listings;
create policy "market delete own or admin" on public.market_listings
  for delete to authenticated
  using ((seller_id = auth.uid() and status <> 'hidden')
         or app_private.is_admin());

create or replace function app_private.has_hidden_listing(r uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.market_listings m
                 where m.rabbit_id = r and m.status = 'hidden');
$$;

-- restrictive: діє додатково до правила «market insert subscriber»
drop policy if exists "market no relist hidden" on public.market_listings;
create policy "market no relist hidden" on public.market_listings
  as restrictive for insert to authenticated
  with check (not app_private.has_hidden_listing(rabbit_id));

commit;
