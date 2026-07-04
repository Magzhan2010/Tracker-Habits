// Утилиты для работы с локальными датами без timezone-проблем.
// Мы храним дату как YYYY-MM-DD (всегда локальная), без часов и минут.

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function fromISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function startOfWeek(d: Date): Date {
  // Понедельник как первый день недели (европейский стиль)
  const r = new Date(d);
  const day = r.getDay(); // 0=вс, 1=пн...
  const diff = day === 0 ? -6 : 1 - day;
  r.setDate(r.getDate() + diff);
  r.setHours(0, 0, 0, 0);
  return r;
}

// Последние N дней, заканчивая сегодня (включая сегодня).
// Возвращает массив ISO-строк от старого к новому.
export function lastNDays(n: number, end: Date = new Date()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) out.push(toISODate(addDays(end, -i)));
  return out;
}

// Годовая сетка для heatmap: 53 недели × 7 дней,
// заканчивая сегодняшним днём (как в GitHub).
export function yearGrid(end: Date = new Date()): string[][] {
  // weeks[0] — самая старая неделя, weeks[last] — текущая
  const weeks: string[][] = [];
  const today = new Date(end);
  today.setHours(0, 0, 0, 0);

  // Находим воскресенье текущей недели (правый край сетки)
  const dayOfWeek = today.getDay();
  const lastSunday = addDays(today, dayOfWeek === 0 ? 0 : -dayOfWeek);

  // 52 недели назад до последнего воскресенья
  const start = addDays(lastSunday, -52 * 7);

  for (let w = 0; w <= 52; w++) {
    const week: string[] = [];
    for (let d = 0; d < 7; d++) {
      const cellDate = addDays(start, w * 7 + d);
      week.push(toISODate(cellDate));
    }
    weeks.push(week);
  }
  return weeks;
}

export const WEEKDAYS_SHORT_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
export const MONTHS_RU = [
  "Янв", "Фев", "Мар", "Апр", "Май", "Июн",
  "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек",
];

export function formatLongDate(iso: string): string {
  const d = fromISODate(iso);
  return `${WEEKDAYS_SHORT_RU[(d.getDay() + 6) % 7]}, ${d.getDate()} ${MONTHS_RU[d.getMonth()]} ${d.getFullYear()}`;
}

// Считает текущую серию (streak) — сколько дней подряд выполнено, включая сегодня или вчера.
export function computeStreak(
  checkInsByDate: Map<string, boolean>,
  end: Date = new Date()
): number {
  let streak = 0;
  let cursor = new Date(end);
  cursor.setHours(0, 0, 0, 0);

  // Если сегодня ещё не отмечен — начинаем со вчерашнего (стрик не должен обрываться
  // только потому, что пользователь ещё не отметил сегодняшний день).
  if (!checkInsByDate.get(toISODate(cursor))) {
    cursor = addDays(cursor, -1);
  }
  while (checkInsByDate.get(toISODate(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
