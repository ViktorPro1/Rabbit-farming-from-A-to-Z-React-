-- Для відновлення з резервної копії: власник може додавати й видаляти
-- лише власні записи журналу переміщень.

grant insert, delete on public.cage_moves to authenticated;

drop policy if exists cage_moves_insert_own on public.cage_moves;
create policy cage_moves_insert_own on public.cage_moves
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists cage_moves_delete_own on public.cage_moves;
create policy cage_moves_delete_own on public.cage_moves
  for delete to authenticated
  using (auth.uid() = user_id);
