"use client";

import { cn } from "@/lib/utils";
import type { CheckIn } from "@/lib/habits/types";
import { getColor } from "@/lib/habits/types";
import {
  WEEKDAYS_SHORT_RU,
  fromISODate,
  lastNDays,
  todayISO,
} from "@/lib/habits/date";

interface WeekStripProps {
  habitId: string;
  color: string;
  dailyGoal: number | null;
  checkIns: CheckIn[];
  onToggleDay: (date: string, completed: boolean) => void;
}

// 7-дневная полоса (последние 7 дней, заканчивая сегодня).
// Будущие дни кликать нельзя.
export function WeekStrip({
  habitId,
  color,
  dailyGoal,
  checkIns,
  onToggleDay,
}: WeekStripProps) {
  const scheme = getColor(color);
  const days = lastNDays(7);
  const today = todayISO();

  const byDate = new Map<string, CheckIn>();
  for (const c of checkIns) {
    if (c.habitId === habitId) byDate.set(c.date, c);
  }

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {days.map((iso) => {
        const d = fromISODate(iso);
        const wdIdx = (d.getDay() + 6) % 7; // 0=Пн
        const ci = byDate.get(iso);
        const isToday = iso === today;
        const isFuture = iso > today;

        // Для количественных — считаем уровень заливки
        let cellClass = "bg-muted/50 hover:bg-muted";
        if (ci) {
          if (dailyGoal && dailyGoal > 0) {
            const ratio = ci.value / dailyGoal;
            if (ratio >= 1) cellClass = scheme.cellL4;
            else if (ratio >= 0.5) cellClass = scheme.cellL3;
            else if (ratio > 0) cellClass = scheme.cellL2;
            else cellClass = "bg-muted/50";
          } else {
            cellClass = ci.completed ? scheme.cellL4 : "bg-muted/50";
          }
        }

        return (
          <button
            key={iso}
            type="button"
            disabled={isFuture}
            onClick={() => {
              if (isFuture) return;
              onToggleDay(iso, !ci?.completed);
            }}
            aria-label={`${WEEKDAYS_SHORT_RU[wdIdx]} ${d.getDate()} — ${
              ci?.completed ? "выполнено" : "не выполнено"
            }`}
            className={cn(
              "group relative flex aspect-square flex-col items-center justify-center rounded-md border text-[10px] transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              cellClass,
              isToday && "ring-1 ring-offset-1 ring-offset-background",
              isToday && scheme.ring,
              isFuture && "opacity-40 cursor-not-allowed",
              !isFuture && "cursor-pointer hover:scale-105",
              "border-border/40"
            )}
          >
            <span className="text-muted-foreground leading-none">
              {WEEKDAYS_SHORT_RU[wdIdx]}
            </span>
            <span className="font-medium leading-tight">{d.getDate()}</span>
            {ci?.completed ? (
              <span
                className={cn(
                  "absolute right-0.5 top-0.5 size-1.5 rounded-full",
                  scheme.cellL4
                )}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
