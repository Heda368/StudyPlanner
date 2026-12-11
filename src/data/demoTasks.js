import { addDaysISO } from '../utils/date'
import { createId } from '../utils/id'

/**
 * Демонстрационные задания для первого запуска.
 * Даты считаются от сегодняшнего дня, поэтому список всегда выглядит актуально.
 * Пользователь может удалить эти задания — они больше не появятся.
 */
export function createDemoTasks() {
  const now = new Date().toISOString()
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 2)

  return [
    {
      id: createId(),
      title: 'Решить задачи по высшей математике',
      subject: 'Математика',
      description: 'Глава 4, задачи 12–28. Разобрать примеры с интегралами и записать решение в тетрадь.',
      dueDate: addDaysISO(1),
      completed: false,
      createdAt: now,
      completedAt: null,
    },
    {
      id: createId(),
      title: 'Подготовить эссе по истории',
      subject: 'История',
      description: 'Эссе на тему «Реформы Петра I»: 3–4 страницы, список источников и собственные выводы.',
      dueDate: addDaysISO(3),
      completed: false,
      createdAt: now,
      completedAt: null,
    },
    {
      id: createId(),
      title: 'Выучить 50 новых слов',
      subject: 'Английский язык',
      description: 'Unit 6: слова из учебника и карточки в приложении. Повторить перед занятием.',
      dueDate: addDaysISO(0),
      completed: false,
      createdAt: now,
      completedAt: null,
    },
    {
      id: createId(),
      title: 'Подготовить презентацию к семинару',
      subject: 'Экономика',
      description: '10 слайдов по теме «Рынок и конкуренция». Добавить примеры и графики.',
      dueDate: addDaysISO(8),
      completed: false,
      createdAt: now,
      completedAt: null,
    },
    {
      id: createId(),
      title: 'Сдать лабораторную по физике',
      subject: 'Физика',
      description: 'Оформить отчёт по лабораторной работе №3, построить графики и сделать вывод.',
      dueDate: addDaysISO(-2),
      completed: true,
      createdAt: now,
      completedAt: yesterday.toISOString(),
    },
  ]
}
