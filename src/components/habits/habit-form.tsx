"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import { COLOR_SCHEMES, COLOR_KEYS, type Habit, type HabitType } from "@/lib/habits/types";
import { useCreateHabit, useUpdateHabit } from "@/hooks/habits/use-habits";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Leaf, Skull } from "lucide-react";

interface HabitFormProps {
  habit?: Habit; // если есть — редактирование
  onSaved?: () => void;
  onCancel?: () => void;
}

export function HabitForm({ habit, onSaved, onCancel }: HabitFormProps) {
  const isEdit = !!habit;
  const create = useCreateHabit();
  const update = useUpdateHabit();

  const [title, setTitle] = useState(habit?.title ?? "");
  const [type, setType] = useState<HabitType>(habit?.type ?? "BUILD");
  const [identity, setIdentity] = useState(habit?.identity ?? "");
  const [isQuantitative, setIsQuantitative] = useState(
    !!(habit?.dailyGoal && habit?.dailyGoal > 0)
  );
  const [dailyGoal, setDailyGoal] = useState<string>(
    habit?.dailyGoal ? String(habit.dailyGoal) : "20"
  );
  const [unit, setUnit] = useState(habit?.unit ?? "страниц");
  const [twoMinute, setTwoMinute] = useState(habit?.twoMinute ?? "");
  const [color, setColor] = useState(habit?.color ?? "emerald");

  const submitting = create.isPending || update.isPending;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Введите название привычки");
      return;
    }

    const payload = {
      title: title.trim(),
      type,
      identity: identity.trim() || null,
      dailyGoal: isQuantitative ? Number(dailyGoal) || null : null,
      unit: isQuantitative ? unit.trim() || null : null,
      twoMinute: twoMinute.trim() || null,
      color,
    };

    if (isEdit && habit) {
      update.mutate(
        { id: habit.id, ...payload },
        {
          onSuccess: () => {
            toast.success("Сохранено");
            onSaved?.();
          },
          onError: () => toast.error("Не удалось сохранить"),
        }
      );
    } else {
      create.mutate(payload, {
        onSuccess: () => {
          toast.success("Привычка добавлена");
          onSaved?.();
        },
        onError: () => toast.error("Не удалось создать"),
      });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Тип привычки */}
      <div className="space-y-2">
        <Label>Тип привычки</Label>
        <ToggleGroup
          type="single"
          value={type}
          onValueChange={(v) => v && setType(v as HabitType)}
          className="grid grid-cols-2 gap-2"
        >
          <ToggleGroupItem
            value="BUILD"
            aria-label="Формирую"
            className="data-[state=on]:bg-emerald-500/15 data-[state=on]:text-emerald-500 data-[state=on]:border-emerald-500/30 gap-2"
          >
            <Leaf className="size-3.5" /> Формирую
          </ToggleGroupItem>
          <ToggleGroupItem
            value="QUIT"
            aria-label="Избавляюсь"
            className="data-[state=on]:bg-rose-500/15 data-[state=on]:text-rose-500 data-[state=on]:border-rose-500/30 gap-2"
          >
            <Skull className="size-3.5" /> Избавляюсь
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Название */}
      <div className="space-y-2">
        <Label htmlFor="title">Название</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            type === "BUILD"
              ? "Читать 20 страниц книги"
              : "Отказ от соцсетей до вечера"
          }
          autoFocus
        />
      </div>

      {/* Идентичность */}
      <div className="space-y-2">
        <Label htmlFor="identity">
          Идентичность{" "}
          <span className="text-muted-foreground text-xs font-normal">
            (по Джеймсу Клиру)
          </span>
        </Label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            «Я —
          </span>
          <Input
            id="identity"
            value={identity}
            onChange={(e) => setIdentity(e.target.value)}
            placeholder={
              type === "BUILD" ? "читатель" : "человек, свободный от зависимости"
            }
            className="flex-1"
          />
          <span className="text-xs text-muted-foreground whitespace-nowrap">»</span>
        </div>
      </div>

      {/* Количественная цель */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="quant" className="cursor-pointer">
            Количественная цель
          </Label>
          <Switch
            id="quant"
            checked={isQuantitative}
            onCheckedChange={setIsQuantitative}
          />
        </div>
        {isQuantitative ? (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label htmlFor="goal" className="text-xs text-muted-foreground">
                Цель в день
              </Label>
              <Input
                id="goal"
                type="number"
                min={1}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="unit" className="text-xs text-muted-foreground">
                Единица
              </Label>
              <Input
                id="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="страниц, минут, мл..."
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Без цели — привычка типа «чек-лист» (выполнил / не выполнил).
          </p>
        )}
      </div>

      {/* Двухминутное правило */}
      <div className="space-y-2">
        <Label htmlFor="twoMinute">
          Правило 2 минут{" "}
          <span className="text-muted-foreground text-xs font-normal">
            (как начать)
          </span>
        </Label>
        <Input
          id="twoMinute"
          value={twoMinute}
          onChange={(e) => setTwoMinute(e.target.value)}
          placeholder="Открыть книгу и прочитать 1 абзац"
        />
      </div>

      {/* Цвет */}
      <div className="space-y-2">
        <Label>Цвет акцента</Label>
        <div className="flex flex-wrap gap-2">
          {COLOR_KEYS.map((key) => {
            const s = COLOR_SCHEMES[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setColor(key)}
                aria-label={s.label}
                className={cn(
                  "size-7 rounded-full transition-all",
                  s.cellL4,
                  color === key
                    ? "ring-2 ring-offset-2 ring-offset-background ring-foreground/50 scale-110"
                    : "hover:scale-110"
                )}
              />
            );
          })}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Отмена
          </Button>
        ) : null}
        <Button type="submit" disabled={submitting}>
          {submitting ? "Сохраняю..." : isEdit ? "Сохранить" : "Создать"}
        </Button>
      </div>
    </form>
  );
}
