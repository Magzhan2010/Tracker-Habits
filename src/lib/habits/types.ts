// Общие типы и константы для трекера привычек.

export type HabitType = "BUILD" | "QUIT";

export interface Habit {
  id: string;
  title: string;
  type: HabitType;
  identity: string | null;
  dailyGoal: number | null;
  unit: string | null;
  twoMinute: string | null;
  color: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CheckIn {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  value: number;
  completed: boolean;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Reflection {
  id: string;
  date: string;
  wins: string | null;
  improve: string | null;
  learnings: string | null;
  createdAt: string;
  updatedAt: string;
}

// Карта возможных цветов карточек привычек.
// Ключ — это то, что хранится в БД (Habit.color).
// Значение — набор Tailwind-классов для разных состояний.
export interface ColorScheme {
  key: string;
  label: string;
  // CSS-переменная / hex для heatmap-ячеек
  cell: string; // слабая заливка
  cellL1: string;
  cellL2: string;
  cellL3: string;
  cellL4: string;
  text: string; // текст акцента
  ring: string; // обводка фокуса
  bg: string; // фон "сегодня выполнено"
  border: string;
  progress: string; // прогресс-бар
}

// Изумруд — основной цвет (зелёный = рост, жизнь, прогресс).
// ВАЖНО: не используем indigo/blue по правилам стиля.
export const COLOR_SCHEMES: Record<string, ColorScheme> = {
  emerald: {
    key: "emerald",
    label: "Изумруд",
    cell: "bg-emerald-500/10",
    cellL1: "bg-emerald-500/30",
    cellL2: "bg-emerald-500/55",
    cellL3: "bg-emerald-500/75",
    cellL4: "bg-emerald-500",
    text: "text-emerald-500",
    ring: "ring-emerald-500/40",
    bg: "bg-emerald-500/15",
    border: "border-emerald-500/30",
    progress: "bg-emerald-500",
  },
  rose: {
    key: "rose",
    label: "Роза",
    cell: "bg-rose-500/10",
    cellL1: "bg-rose-500/30",
    cellL2: "bg-rose-500/55",
    cellL3: "bg-rose-500/75",
    cellL4: "bg-rose-500",
    text: "text-rose-500",
    ring: "ring-rose-500/40",
    bg: "bg-rose-500/15",
    border: "border-rose-500/30",
    progress: "bg-rose-500",
  },
  amber: {
    key: "amber",
    label: "Янтарь",
    cell: "bg-amber-500/10",
    cellL1: "bg-amber-500/30",
    cellL2: "bg-amber-500/55",
    cellL3: "bg-amber-500/75",
    cellL4: "bg-amber-500",
    text: "text-amber-500",
    ring: "ring-amber-500/40",
    bg: "bg-amber-500/15",
    border: "border-amber-500/30",
    progress: "bg-amber-500",
  },
  teal: {
    key: "teal",
    label: "Бирюза",
    cell: "bg-teal-500/10",
    cellL1: "bg-teal-500/30",
    cellL2: "bg-teal-500/55",
    cellL3: "bg-teal-500/75",
    cellL4: "bg-teal-500",
    text: "text-teal-500",
    ring: "ring-teal-500/40",
    bg: "bg-teal-500/15",
    border: "border-teal-500/30",
    progress: "bg-teal-500",
  },
  violet: {
    key: "violet",
    label: "Аметист",
    cell: "bg-violet-500/10",
    cellL1: "bg-violet-500/30",
    cellL2: "bg-violet-500/55",
    cellL3: "bg-violet-500/75",
    cellL4: "bg-violet-500",
    text: "text-violet-500",
    ring: "ring-violet-500/40",
    bg: "bg-violet-500/15",
    border: "border-violet-500/30",
    progress: "bg-violet-500",
  },
  orange: {
    key: "orange",
    label: "Оранж",
    cell: "bg-orange-500/10",
    cellL1: "bg-orange-500/30",
    cellL2: "bg-orange-500/55",
    cellL3: "bg-orange-500/75",
    cellL4: "bg-orange-500",
    text: "text-orange-500",
    ring: "ring-orange-500/40",
    bg: "bg-orange-500/15",
    border: "border-orange-500/30",
    progress: "bg-orange-500",
  },
};

export function getColor(key: string): ColorScheme {
  return COLOR_SCHEMES[key] ?? COLOR_SCHEMES.emerald;
}

export const COLOR_KEYS = Object.keys(COLOR_SCHEMES);
