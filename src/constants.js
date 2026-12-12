export const STORAGE_KEY = 'study-planner.tasks.v1'

export const VIEWS = {
  upcoming: {
    label: 'Предстоящие',
    heading: 'Предстоящие задания',
    subtitle: 'Держите фокус на ближайших дедлайнах — всё важное перед глазами.',
    emptyTitle: 'Предстоящих заданий нет',
    emptyText: 'Отличная работа! Добавьте новое задание, когда появится следующая учебная задача.',
  },
  completed: {
    label: 'Выполненные',
    heading: 'Выполненные задания',
    subtitle: 'Отличная работа! Здесь собрано всё, что вы уже закрыли.',
    emptyTitle: 'Пока ничего не выполнено',
    emptyText: 'Отметьте задание галочкой, и оно переедет в этот раздел.',
  },
  all: {
    label: 'Все задания',
    heading: 'Все задания',
    subtitle: 'Все учебные задачи в одном месте — удобно планировать неделю.',
    emptyTitle: 'Список пока пуст',
    emptyText: 'Добавьте первое учебное задание, чтобы начать планировать.',
  },
}

export const NAV_ITEMS = [
  { id: 'all', label: 'Все задания', icon: 'grid' },
  { id: 'upcoming', label: 'Предстоящие', icon: 'calendar' },
  { id: 'completed', label: 'Выполненные', icon: 'check' },
]

export const SORT_OPTIONS = [
  { value: 'created-desc', label: 'Сначала новые' },
  { value: 'due-asc', label: 'По сроку' },
  { value: 'priority', label: 'По приоритету' },
]

export const MODES = [
  { id: 'list', label: 'Список' },
  { id: 'calendar', label: 'Календарь' },
  { id: 'stats', label: 'Статистика' },
]

export const SUBJECT_TONES = 6
