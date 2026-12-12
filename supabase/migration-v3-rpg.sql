-- ============================================================
--  RPG-Планер: Битва с дедлайнами — миграция v3.0
-- ============================================================
--  Что делает скрипт:
--   1. Удаляет старую колонку priority.
--   2. Добавляет monster_hp (HP монстра) и xp_reward (награда XP).
--   3. Переводит статусы на «В бою» / «Побежден».
--   4. Обновляет существующие задания без потери данных.
--
--  Как применить:
--   1. Supabase → SQL Editor → New query.
--   2. Вставьте весь файл и нажмите Run.
--   3. Должно появиться: Success. No rows returned.
--
--  Скрипт безопасно запускать повторно: задания не удаляются.
-- ============================================================

-- 1. Убираем приоритеты прошлой версии -----------------------
alter table public.tasks drop column if exists priority;

-- 2. Характеристики монстра ----------------------------------
alter table public.tasks
  add column if not exists monster_hp integer not null default 100;

alter table public.tasks
  add column if not exists xp_reward integer not null default 50;

-- Выравниваем возможные пустые/некорректные значения
update public.tasks
   set monster_hp = 100
 where monster_hp is null or monster_hp <= 0;

update public.tasks
   set xp_reward = 50
 where xp_reward is null or xp_reward < 0;

alter table public.tasks alter column monster_hp set default 100;
alter table public.tasks alter column monster_hp set not null;

alter table public.tasks alter column xp_reward set default 50;
alter table public.tasks alter column xp_reward set not null;

alter table public.tasks drop constraint if exists tasks_monster_hp_check;
alter table public.tasks
  add constraint tasks_monster_hp_check check (monster_hp between 1 and 99999);

alter table public.tasks drop constraint if exists tasks_xp_reward_check;
alter table public.tasks
  add constraint tasks_xp_reward_check check (xp_reward between 0 and 99999);

-- 3. Новые статусы «В бою» / «Побежден» ----------------------
--    Сначала убираем старые CHECK-ограничения на status,
--    иначе они не пропустят новые значения.
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'public.tasks'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.tasks drop constraint %I', constraint_name);
  end loop;
end $$;

-- Переносим старые значения статусов
update public.tasks
   set status = 'Побежден'
 where lower(status) in (
   'completed', 'complete', 'done', 'true',
   'выполнено', 'побежден', 'побеждён'
 );

update public.tasks
   set status = 'В бою'
 where status is null
    or lower(status) in (
      'pending', 'active', 'todo', 'in progress', 'in_progress', 'false',
      'в процессе', 'в бою'
    );

-- Страховка: любые неизвестные значения становятся «В бою»
update public.tasks
   set status = 'В бою'
 where status not in ('В бою', 'Побежден');

alter table public.tasks alter column status set default 'В бою';
alter table public.tasks alter column status set not null;

alter table public.tasks drop constraint if exists tasks_status_check;
alter table public.tasks
  add constraint tasks_status_check
  check (status in ('В бою', 'Побежден'));

-- 4. Комментарии к полям -------------------------------------
comment on column public.tasks.monster_hp is 'Здоровье монстра: 50 — легкий, 100 — средний, 300 — босс';
comment on column public.tasks.xp_reward is 'Опыт героя за победу над монстром';
comment on column public.tasks.status is 'Статус квеста: «В бою» или «Побежден»';

-- 5. Сообщаем API Supabase об изменении схемы -----------------
notify pgrst, 'reload schema';

-- 6. Проверка результата (необязательно) ---------------------
-- select status, count(*) from public.tasks group by status;
-- select id, title, monster_hp, xp_reward, status from public.tasks order by id;
