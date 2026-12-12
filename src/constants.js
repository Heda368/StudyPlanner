export const STORAGE_KEY = 'study-planner.tasks.v1'

export const VIEWS = {
  upcoming: {
    label: 'В бою',
    heading: 'Квесты в бою',
    subtitle:
      'Монстры ждут удара. Завершите квест до дедлайна — и заберите награду опытом.',
    emptyTitle: 'Все монстры повержены',
    emptyText:
      'В журнале не осталось активных квестов. Примите новый вызов, когда будете готовы.',
  },
  completed: {
    label: 'Побеждены',
    heading: 'Зал славы',
    subtitle:
      'Здесь покоятся побеждённые монстры. Каждая строка летописи — ваш опыт.',
    emptyTitle: 'Зал славы пока пуст',
    emptyText:
      'Нанесите первый удар по монстру — и он попадёт в эту летопись.',
  },
  all: {
    label: 'Все квесты',
    heading: 'Журнал квестов',
    subtitle:
      'Все монстры, их здоровье и награды — на одном развороте.',
    emptyTitle: 'Журнал пуст',
    emptyText:
      'Примите первый вызов, чтобы начать свою летопись побед.',
  },
}

export const NAV_ITEMS = [
  { id: 'all', label: 'Все квесты', icon: 'scroll' },
  { id: 'upcoming', label: 'В бою', icon: 'swords' },
  { id: 'completed', label: 'Побеждены', icon: 'skull' },
]

export const SORT_OPTIONS = [
  { value: 'created-desc', label: 'Сначала новые' },
  { value: 'due-asc', label: 'По сроку' },
  { value: 'difficulty', label: 'По сложности' },
]

export const MODES = [
  { id: 'list', label: 'Квесты' },
  { id: 'calendar', label: 'Календарь' },
  { id: 'stats', label: 'Статистика' },
]

export const SUBJECT_TONES = 6
