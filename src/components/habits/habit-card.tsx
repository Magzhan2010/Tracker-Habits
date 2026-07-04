"use client";

import { useState } from "react";
import {
  Flame,
  MoreHorizontal,
  Pencil,
  Trash2,
  Target,
  Zap,
  CheckCircle2,
  Minus,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { HabitForm } from "./habit-form";
import { WeekStrip } from "./week-strip";
import { Heatmap } from "./heatmap";
import { getColor, type CheckIn, type Habit } from "@/lib/habits/types";
import {
  computeStreak,
  fromISODate,
  todayISO,
} from "@/lib/habits/date";
import { useDeleteHabit } from "@/hooks/habits/use-habits";
import {
  useUpsertCheckIn,
  useDeleteCheckIn,
} from "@/hooks/habits/use-checkins";
import { toast } from "sonner";

interface HabitCardProps {
  habit: Habit;
  checkIns: CheckIn[];
}

export function HabitCard({ habit, checkIns }: HabitCardProps) {
  const scheme = getColor(habit.color);
  const today = todayISO();
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const upsert = useUpsertCheckIn();
  const remove = useDeleteCheckIn();
  const deleteHabit = useDeleteHabit();

  // Сегодняшняя отметка
  const todayCI = checkIns.find((c) => c.habitId === habit.id && c.date === today);

  // Streak — считаем по всем completed-отметкам этой привычки
  const streakMap = useMemoStreakMap(checkIns, habit.id);
  const streak = computeStreak(streakMap);

  // Прогресс к цели (только количественные)
  const goal = habit.dailyGoal ?? 0;
  const todayValue = todayCI?.value ?? 0;
  const progressPct = goal > 0 ? Math.min(100, (todayValue / goal) * 100) : 0;
  const isQuantitative = goal > 0 && habit.unit;

  function handleToggleToday(completed: boolean) {
    if (completed) {
      upsert.mutate({
        habitId: habit.id,
        date: today,
        completed: true,
        ...(isQuantitative ? { value: goal || 1 } : {}),
      });
      toast.success(`Отметка за сегодня поставлена`, {
        description: habit.title,
      });
    } else {
      remove.mutate({ habitId: habit.id, date: today });
      toast(`Отметка снята`, { description: habit.title });
    }
  }

  function handleSetValue(delta: number) {
    if (!isQuantitative) return;
    const next = Math.max(0, todayValue + delta);
    upsert.mutate({
      habitId: habit.id,
      date: today,
      value: next,
    });
  }

  return (
    <>
      <Card
        className={cn(
          "relative overflow-hidden border-border/50 transition-colors",
          todayCI?.completed && scheme.border
        )}
      >
        {/* Тонкая цветная полоска слева — цвет привычки */}
        <div className={cn("absolute inset-y-0 left-0 w-1", scheme.cellL4)} />

        <CardHeader className="pl-5 pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-base leading-tight">
                  {habit.title}
                </CardTitle>
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] py-0 px-1.5",
                    habit.type === "QUIT"
                      ? "border-rose-500/40 text-rose-500"
                      : cn(scheme.border, scheme.text)
                  )}
                >
                  {habit.type === "QUIT" ? "Избавляюсь" : "Формирую"}
                </Badge>
              </div>
              {habit.identity ? (
                <p className={cn("text-xs italic", scheme.text)}>
                  «Я — {habit.identity}»
                </p>
              ) : null}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-7">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditOpen(true)}>
                  <Pencil className="size-4 mr-2" /> Редактировать
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setShowHeatmap((v) => !v)}>
                  <Target className="size-4 mr-2" />
                  {showHeatmap ? "Скрыть heatmap" : "Показать heatmap"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="size-4 mr-2" /> Удалить
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent className="pl-5 space-y-3">
          {/* Двухминутное правило */}
          {habit.twoMinute ? (
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Zap className={cn("size-3", scheme.text)} />
              <span>
                Правило 2 минут: <span className="text-foreground">{habit.twoMinute}</span>
              </span>
            </div>
          ) : null}

          {/* Сегодняшний ввод */}
          {isQuantitative ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Сегодня</span>
                <span className={cn("font-mono font-semibold", scheme.text)}>
                  {todayValue} / {goal} {habit.unit}
                </span>
              </div>
              <Progress
                value={progressPct}
                className={cn("h-2", "[&>div]:bg-muted-foreground/30")}
              />
              <div className="flex items-center gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="size-8 p-0"
                  onClick={() => handleSetValue(-1)}
                  disabled={upsert.isPending}
                  aria-label="Уменьшить"
                >
                  <Minus className="size-3" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="size-8 p-0"
                  onClick={() => handleSetValue(+1)}
                  disabled={upsert.isPending}
                  aria-label="Увеличить"
                >
                  <Plus className="size-3" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={todayCI?.completed ? "default" : "outline"}
                  className={cn(
                    "ml-auto gap-1.5",
                    todayCI?.completed && cn(scheme.bg, scheme.text, scheme.border, "border")
                  )}
                  onClick={() => handleToggleToday(!todayCI?.completed)}
                  disabled={upsert.isPending}
                >
                  <CheckCircle2 className="size-3.5" />
                  {todayCI?.completed ? "Готово" : "Отметить"}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              type="button"
              size="sm"
              variant={todayCI?.completed ? "default" : "outline"}
              className={cn(
                "w-full gap-2",
                todayCI?.completed && cn(scheme.bg, scheme.text, scheme.border, "border")
              )}
              onClick={() => handleToggleToday(!todayCI?.completed)}
              disabled={upsert.isPending || remove.isPending}
            >
              <CheckCircle2 className="size-4" />
              {todayCI?.completed ? "Сегодня выполнено" : "Отметить сегодня"}
            </Button>
          )}

          {/* Streak и недельная полоса */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs">
              <Flame
                className={cn(
                  "size-3.5",
                  streak > 0 ? "text-orange-500" : "text-muted-foreground"
                )}
              />
              <span className="font-medium">{streak}</span>
              <span className="text-muted-foreground">дн. подряд</span>
            </div>
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-xs text-muted-foreground"
              onClick={() => setShowHeatmap((v) => !v)}
            >
              {showHeatmap ? "Скрыть год" : "Показать год"}
            </Button>
          </div>

          <WeekStrip
            habitId={habit.id}
            color={habit.color}
            dailyGoal={habit.dailyGoal}
            checkIns={checkIns}
            onToggleDay={(date, completed) => {
              if (completed) {
                upsert.mutate({
                  habitId: habit.id,
                  date,
                  completed: true,
                  ...(isQuantitative ? { value: goal || 1 } : {}),
                });
              } else {
                remove.mutate({ habitId: habit.id, date });
              }
            }}
          />

          <AnimatePresence initial={false}>
            {showHeatmap ? (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden pt-2"
              >
                <Heatmap
                  habitId={habit.id}
                  color={habit.color}
                  dailyGoal={habit.dailyGoal}
                  checkIns={checkIns}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Модалка редактирования */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Редактировать привычку</DialogTitle>
            <DialogDescription>
              Измени параметры привычки. Изменения вступят в силу сразу.
            </DialogDescription>
          </DialogHeader>
          <HabitForm
            habit={habit}
            onSaved={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Подтверждение удаления */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить привычку?</AlertDialogTitle>
            <AlertDialogDescription>
              Все отметки за дни будут удалены вместе с привычкой. Это действие
              нельзя отменить.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                deleteHabit.mutate(habit.id, {
                  onSuccess: () => {
                    toast.success("Привычка удалена");
                    setDeleteOpen(false);
                  },
                  onError: () => toast.error("Не удалось удалить"),
                });
              }}
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// Локальный хук-помощник: строит Map<date, completed> для конкретной привычки.
function useMemoStreakMap(checkIns: CheckIn[], habitId: string) {
  // Не используем useMemo чтобы не плодить хуки; простой Map строится быстро.
  const map = new Map<string, boolean>();
  for (const c of checkIns) {
    if (c.habitId === habitId && c.completed) map.set(c.date, true);
  }
  return map;
}
