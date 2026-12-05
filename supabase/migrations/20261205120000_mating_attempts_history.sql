-- Історія повторних злучок: усі попередні дати, а не лише остання.
-- Старе поле previous_mating_date лишається.
alter table public.matings
  add column if not exists previous_mating_dates date[] default '{}';
alter table public.litters
  add column if not exists previous_mating_dates date[] default '{}';

-- Переносимо вже збережену попередню дату в історію
update public.matings
  set previous_mating_dates = array[previous_mating_date::date]
  where previous_mating_date is not null
    and coalesce(cardinality(previous_mating_dates), 0) = 0;
update public.litters
  set previous_mating_dates = array[previous_mating_date::date]
  where previous_mating_date is not null
    and coalesce(cardinality(previous_mating_dates), 0) = 0;
