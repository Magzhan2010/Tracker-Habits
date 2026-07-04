"use client";

import { useMemo } from "react";
import type { CheckIn } from "@/lib/habits/types";
import { getColor } from "@/lib/habits/types";
import {
  MONTHS_RU,
  WEEKDAYS_SHORT_RU,
  fromISODate,
  formatLongDate,
  todayISO,
  yearGrid,
} from "@/lib/habits/date";
import { cn } from "@/lib/utils";

interface HeatmapProps {
  habitId: string;
  color: string;
  dailyGoal: number | null;
  checkIns: CheckIn[];
}

// GitHub-style годовой heatmap.
// Столбцы — недели, строки — дни недели (Пн..Вс).
// Ячейка красится по уровню выполнения:
//   0 = пусто / не отмечено
//   L1 = частично (<50% цели)
//   L2 = средне (50-99%)
//   L3 = выполнено (>=100%)
//   L4 = перевыполнено (>150%) — только для количественных
function levelFor(checkIn: CheckIn | undefined, dailyGoal: number | null): 0 | 1 | 2 | 3 | 4 {
  if (!checkIn) return 0;
  if (!dailyGoal || dailyGoal <= 0) return checkIn.completed ? 4 : 0;
  const ratio = checkIn.value / dailyGoal;
  if (ratio >= 1.5) return 4;
  if (ratio >= 1) return 3;
  if (ratio >= 0.5) return 2;
  if (ratio > 0) return 1;
  return 0;
}

export function Heatmap({ habitId, color, dailyGoal, checkIns }: HeatmapProps) {
  const scheme = getColor(color);
  const weeks = useMemo(() => yearGrid(), []);
  const today = todayISO();

  // Индексируем отметки этой привычки по дате
  const byDate = useMemo(() => {
    const map = new Map<string, CheckIn>();
    for (const c of checkIns) {
      if (c.habitId === habitId) map.set(c.date, c);
    }
    return map;
  }, [checkIns, habitId]);

  // Подписи месяцев — берём первый день каждой недели, где сменился месяц
  const monthLabels = useMemo(() => {
    const labels: { weekIdx: number; label: string }[] = [];
    let prevMonth = -1;
    weeks.forEach((week, i) => {
      const first = fromISODate(week[0]);
      const m = first.getMonth();
      if (m !== prevMonth) {
        labels.push({ weekIdx: i, label: MONTHS_RU[m] });
        prevMonth = m;
      }
    });
    return labels;
  }, [weeks]);

  // Статистика за год
  const stats = useMemo(() => {
    let completed = 0;
    let totalValue = 0;
    for (const c of byDate.values()) {
      if (c.completed) completed++;
      totalValue += c.value;
    }
    return { completed, totalValue };
  }, [byDate]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Выполнено дней за год:{" "}
          <span className={cn("font-semibold", scheme.text)}>{stats.completed}</span>
          {dailyGoal ? (
            <>
              {" • "}Суммарно:{" "}
              <span className={cn("font-semibold", scheme.text)}>
                {stats.totalValue} {dailyGoal ? "" : ""}
              </span>
            </>
          ) : null}
        </span>
        <div className="flex items-center gap-1">
          <span className="mr-1">Меньше</span>
          <div className={cn("size-3 rounded-[3px] bg-muted")} />
          <div className={cn("size-3 rounded-[3px]", scheme.cellL1)} />
          <div className={cn("size-3 rounded-[3px]", scheme.cellL2)} />
          <div className={cn("size-3 rounded-[3px]", scheme.cellL3)} />
          <div className={cn("size-3 rounded-[3px]", scheme.cellL4)} />
          <span className="ml-1">Больше</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex flex-col gap-1 min-w-max">
          {/* Подписи месяцев */}
          <div className="flex gap-[3px] pl-7 text-[10px] text-muted-foreground h-3">
            {weeks.map((_, i) => {
              const lbl = monthLabels.find((m) => m.weekIdx === i);
              return (
                <div key={i} className="w-[13px]">
                  {lbl ? <span className="whitespace-nowrap">{lbl.label}</span> : null}
                </div>
              );
            })}
          </div>

          <div className="flex gap-[3px]">
            {/* Подписи дней недели */}
            <div className="flex flex-col gap-[3px] text-[10px] text-muted-foreground pr-1">
              {WEEKDAYS_SHORT_RU.map((d, i) => (
                <div key={d} className="h-[13px] leading-[13px]">
                  {i % 2 === 0 ? d : ""}
                </div>
              ))}
            </div>

            {/* Сетка */}
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-[3px]">
                {week.map((iso) => {
                  const ci = byDate.get(iso);
                  const lvl = levelFor(ci, dailyGoal);
                  const isFuture = iso > today;
                  const cls =
                    lvl === 0
                      ? "bg-muted/60"
                      : lvl === 1
                      ? scheme.cellL1
                      : lvl === 2
                      ? scheme.cellL2
                      : lvl === 3
                      ? scheme.cellL3
                      : scheme.cellL4;
                  return (
                    <div
                      key={iso}
                      title={`${formatLongDate(iso)}${
                        ci ? ` • ${ci.value}${dailyGoal ? `/${dailyGoal}` : ""}` : ""
                      }${ci?.completed ? " • выполнено" : ""}`}
                      className={cn(
                        "size-[13px] rounded-[3px] transition-colors",
                        cls,
                        isFuture && "opacity-30"
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
