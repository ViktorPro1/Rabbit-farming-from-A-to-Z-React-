-- Майданчик, крок 3: гості бачать фото лише тих кролів, що зараз у продажу.
-- Бакет rabbit-photos лишається приватним; інші фото недоступні, як і раніше.

begin;

create or replace function app_private.is_listed_photo(object_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.market_listings m
    where m.status = 'active' and m.expires_at > now()
      and app_private.can_sell(m.seller_id)
      -- повне фото або його мініатюра (правило як у thumbPathOf на сайті)
      and (object_name = m.photo_path
           or object_name =
              regexp_replace(m.photo_path, '\.(webp|jpg)$', '_thumb.\1'))
      and split_part(object_name, '/', 1) = m.seller_id::text
  );
$$;

drop policy if exists "market_photos_public_read" on storage.objects;
create policy "market_photos_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'rabbit-photos' and app_private.is_listed_photo(name));

commit;
