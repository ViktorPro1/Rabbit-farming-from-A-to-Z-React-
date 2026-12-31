-- Тип санітарної обробки в журналі: дезінфекція, дезінсекція, дератизація.
-- Усі наявні записи лишаються дезінфекцією.

alter table public.cage_disinfections
  add column if not exists kind text not null default 'disinfection';

alter table public.cage_disinfections
  drop constraint if exists cage_disinfections_kind_check;
alter table public.cage_disinfections
  add constraint cage_disinfections_kind_check
  check (kind in ('disinfection', 'disinsection', 'deratization'));

comment on column public.cage_disinfections.kind is
  'Тип обробки: disinfection, disinsection, deratization';
