-- ============================================================
--  Study Planner — доступ для anon к уже созданной таблице tasks
-- ============================================================
--  Этот файл нужен, если таблица tasks уже существует, но
--  приложение получает ошибку:
--    permission denied for table tasks
--
--  Как применить:
--   1. Откройте проект в Supabase → SQL Editor → New query.
--   2. Вставьте весь этот файл и нажмите Run.
--   3. Вернитесь в приложение и нажмите «Повторить».
--
--  Скрипт не удаляет и не изменяет задания. Он только выдаёт
--  права роли anon и создаёт политики RLS.
-- ============================================================

-- 1. Включаем RLS (если ещё не включён)
alter table public.tasks enable row level security;

-- 2. Удаляем только одноимённые политики, чтобы можно было
--    запускать скрипт повторно
drop policy if exists "study_planner_tasks_select" on public.tasks;
drop policy if exists "study_planner_tasks_insert" on public.tasks;
drop policy if exists "study_planner_tasks_update" on public.tasks;
drop policy if exists "study_planner_tasks_delete" on public.tasks;

-- 3. Разрешаем приложению читать, добавлять, изменять и удалять
create policy "study_planner_tasks_select"
  on public.tasks for select
  to anon
  using (true);

create policy "study_planner_tasks_insert"
  on public.tasks for insert
  to anon
  with check (true);

create policy "study_planner_tasks_update"
  on public.tasks for update
  to anon
  using (true)
  with check (true);

create policy "study_planner_tasks_delete"
  on public.tasks for delete
  to anon
  using (true);

-- 4. Выдаём права на таблицу
grant usage on schema public to anon;
grant select, insert, update, delete on table public.tasks to anon;

-- 5. Если id — identity/serial, выдаём права на последовательность
do $$
declare
  seq_name text;
begin
  seq_name := pg_get_serial_sequence('public.tasks', 'id');

  if seq_name is not null then
    execute format('grant usage, select on sequence %s to anon', seq_name);
  end if;
end $$;

-- 6. Просим API Supabase обновить схему
notify pgrst, 'reload schema';
