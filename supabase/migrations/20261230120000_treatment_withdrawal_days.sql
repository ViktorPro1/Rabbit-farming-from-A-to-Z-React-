-- Каренція: скільки днів після останнього введення препарату
-- не можна забивати тварину. Значення вводить господар з інструкції.
-- NULL = строк не вказано, 0 = каренції немає.

alter table public.treatments
  add column if not exists withdrawal_days integer;

alter table public.treatments
  drop constraint if exists treatments_withdrawal_days_check;
alter table public.treatments
  add constraint treatments_withdrawal_days_check
  check (withdrawal_days is null or withdrawal_days between 0 and 365);

comment on column public.treatments.withdrawal_days is
  'Період виведення (каренції), днів після останнього введення';
