-- Повне видалення деактивованого користувача з адмін-панелі.
-- Скрипт можна запускати повторно. Фото зі сховища видаляє сам сайт
-- (через Storage API), тут для цього лише права адміністратора.

begin;

create schema if not exists app_private;

-- Видаляє рядки таблиці за умовою, але спочатку все, що на них посилається
-- зовнішніми ключами (так не треба перелічувати таблиці вручну).
-- Посилання "on delete set null / set default" не чіпаються.
create or replace function app_private.purge_rows(
  p_table regclass, p_where text, p_seen oid[] default '{}'
)
returns void language plpgsql set search_path = '' as $$
declare
  fk record;
begin
  for fk in
    select c.conrelid::regclass as child,
           ca.attname as child_col,
           pa.attname as parent_col
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class r on r.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = r.relnamespace
    join pg_catalog.pg_attribute ca
      on ca.attrelid = c.conrelid and ca.attnum = c.conkey[1]
    join pg_catalog.pg_attribute pa
      on pa.attrelid = c.confrelid and pa.attnum = c.confkey[1]
    where c.contype = 'f'
      and c.confrelid = p_table
      and c.conrelid <> p_table
      and not (c.conrelid = any (p_seen))
      and c.confdeltype not in ('n', 'd')
      and n.nspname = 'public'
      and array_length(c.conkey, 1) = 1
  loop
    perform app_private.purge_rows(
      fk.child,
      format('%I in (select %I from %s where %s)',
             fk.child_col, fk.parent_col, p_table, p_where),
      p_seen || p_table::oid
    );
  end loop;

  execute format('delete from %s where %s', p_table, p_where);
end;
$$;

revoke all on function app_private.purge_rows(regclass, text, oid[])
  from public, anon, authenticated;

create or replace function public.admin_delete_user(p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_email text;
  tbl regclass;
begin
  if not exists (select 1 from public.admins a where a.user_id = auth.uid()) then
    raise exception 'Доступ заборонено: лише для адміністраторів'
      using errcode = '42501';
  end if;
  if p_user_id = auth.uid()
     or exists (select 1 from public.admins a where a.user_id = p_user_id) then
    raise exception 'Адміністратора видалити не можна';
  end if;
  if exists (select 1 from public.profiles p where p.id = p_user_id) then
    raise exception 'Спочатку деактивуйте користувача';
  end if;

  select u.email into v_email from auth.users u where u.id = p_user_id;
  if not found then
    raise exception 'Користувача не знайдено';
  end if;

  -- 1) таблиці з rabbit_id без власного user_id (власник через кроля)
  for tbl in
    select format('public.%I', c.table_name)::regclass
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
     and t.table_type = 'BASE TABLE'
    where c.table_schema = 'public' and c.column_name = 'rabbit_id'
      and not exists (
        select 1 from information_schema.columns u
        where u.table_schema = 'public' and u.table_name = c.table_name
          and u.column_name in ('user_id', 'seller_id'))
  loop
    perform app_private.purge_rows(tbl, format(
      'rabbit_id in (select id from public.rabbits where user_id = %L)',
      p_user_id));
  end loop;

  -- 2) усі таблиці з колонкою user_id
  for tbl in
    select format('public.%I', c.table_name)::regclass
    from information_schema.columns c
    join information_schema.tables t
      on t.table_schema = c.table_schema and t.table_name = c.table_name
     and t.table_type = 'BASE TABLE'
    where c.table_schema = 'public' and c.column_name = 'user_id'
      and c.table_name <> 'admins'
    order by c.table_name
  loop
    perform app_private.purge_rows(tbl, format('user_id = %L', p_user_id));
  end loop;

  -- 3) прив'язка коду запрошення (сам код лишається використаним)
  update public.invite_codes set used_by = null where used_by = p_user_id;

  -- 4) заявки з тією ж поштою
  delete from public.leads l where lower(l.email) = lower(v_email);

  -- 5) сам обліковий запис (решта таблиць видаляється каскадом)
  delete from auth.users u where u.id = p_user_id;
end;
$$;

revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- Адміністратор може бачити і видаляти фото лише деактивованих користувачів
drop policy if exists "rabbit_photos_admin_select_deactivated" on storage.objects;
create policy "rabbit_photos_admin_select_deactivated" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'rabbit-photos'
    and exists (select 1 from public.admins a where a.user_id = auth.uid())
    and not exists (select 1 from public.profiles p
                    where p.id::text = (storage.foldername(name))[1])
  );

drop policy if exists "rabbit_photos_admin_delete_deactivated" on storage.objects;
create policy "rabbit_photos_admin_delete_deactivated" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'rabbit-photos'
    and exists (select 1 from public.admins a where a.user_id = auth.uid())
    and not exists (select 1 from public.profiles p
                    where p.id::text = (storage.foldername(name))[1])
  );

commit;
