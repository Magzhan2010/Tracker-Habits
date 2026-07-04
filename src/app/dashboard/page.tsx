"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, CalendarDays, Leaf, Skull } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/habits/user-menu";
import { HabitCard } from "@/components/habits/habit-card";
import { HabitForm } from "@/components/habits/habit-form";
import { IdentityBanner } from "@/components/habits/identity-banner";
import { ReflectionCard } from "@/components/habits/reflection-card";
import { useHabits } from "@/hooks/habits/use-habits";
import { useCheckIns } from "@/hooks/habits/use-checkins";
import { todayISO, formatLongDate } from "@/lib/habits/date";
import type { HabitType } from "@/lib/habits/types";

export default function Home() {
  const today = todayISO();
  const { data: habits, isLoading: habitsLoading } = useHabits();
  const { data: checkIns, isLoading: checkInsLoading } = useCheckIns();
  const [tab, setTab] = useState<HabitType | "ALL">("BUILD");
  const [addOpen, setAddOpen] = useState(false);

  const buildHabits = useMemo(
    () => (habits ?? []).filter((h) => h.type === "BUILD"),
    [habits]
  );
  const quitHabits = useMemo(
    () => (habits ?? []).filter((h) => h.type === "QUIT"),
    [habits]
  );

  const visibleHabits = useMemo(() => {
    if (tab === "ALL") return habits ?? [];
    return (habits ?? []).filter((h) => h.type === tab);
  }, [habits, tab]);

  // Статистика за сегодня
  const todayStats = useMemo(() => {
    const all = habits ?? [];
    if (all.length === 0) return { done: 0, total: 0 };
    const todayCheckIns = (checkIns ?? []).filter(
      (c) => c.date === today && c.completed
    );
    const doneIds = new Set(todayCheckIns.map((c) => c.habitId));
    return { done: doneIds.size, total: all.length };
  }, [habits, checkIns, today]);

  const loading = habitsLoading || checkInsLoading;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
              <Leaf className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-semibold leading-tight truncate">
                Atomic Tracker
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1 truncate">
                <CalendarDays className="size-3" />
                {formatLongDate(today)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1 text-xs">
              <span className="text-muted-foreground">Сегодня:</span>
              <span className="font-semibold">
                {todayStats.done} / {todayStats.total}
              </span>
            </div>
            <Link href="/profile" className="hidden sm:inline-flex" prefetch={false}>
              <Button variant="ghost" size="icon" className="rounded-full" aria-label="Профиль и статистика">
                <Leaf className="size-4 text-emerald-500" />
              </Button>
            </Link>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5">
                  <Plus className="size-4" />
                  <span className="hidden sm:inline">Привычка</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                  <DialogTitle>Новая привычка</DialogTitle>
                  <DialogDescription>
                    Опиши привычку, которую хочешь формировать или от которой
                    избавляешься. Можно задать количественную цель и
                    идентичность.
                  </DialogDescription>
                </DialogHeader>
                <HabitForm onSaved={() => setAddOpen(false)} />
              </DialogContent>
            </Dialog>
            <UserMenu variant="dashboard" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl w-full px-4 sm:px-6 py-6 space-y-6 flex-1">
        {/* Идентичность */}
        {!habitsLoading && habits && habits.length > 0 ? (
          <IdentityBanner habits={habits} />
        ) : null}

        {/* Tabs: Формирую / Избавляюсь / Все */}
        {loading ? null : (
          habits && habits.length > 0 ? (
            <Tabs
              value={tab}
              onValueChange={(v) => setTab(v as HabitType | "ALL")}
            >
              <TabsList className="grid w-full max-w-md grid-cols-3">
                <TabsTrigger value="BUILD" className="gap-1.5">
                  <Leaf className="size-3.5 text-emerald-500" />
                  Формирую
                  <span className="text-[10px] text-muted-foreground">
                    {buildHabits.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="QUIT" className="gap-1.5">
                  <Skull className="size-3.5 text-rose-500" />
                  Избавляюсь
                  <span className="text-[10px] text-muted-foreground">
                    {quitHabits.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="ALL">Все</TabsTrigger>
              </TabsList>
            </Tabs>
          ) : null
        )}

        {/* Содержимое */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-xl" />
            ))}
          </div>
        ) : habits && habits.length === 0 ? (
          <EmptyState onAdd={() => setAddOpen(true)} />
        ) : visibleHabits.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center text-muted-foreground">
              В этой категории пока пусто. Добавь привычку, чтобы начать.
            </CardContent>
          </Card>
        ) : (
          <motion.div
            layout
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleHabits.map((habit) => (
              <motion.div
                key={habit.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <HabitCard habit={habit} checkIns={checkIns ?? []} />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Рефлексия */}
        {!checkInsLoading ? <ReflectionCard /> : null}
      </main>

      <footer className="border-t border-border/40 py-4 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center text-xs text-muted-foreground">
          Трекер по методу Джеймса Клира · «Атомные привычки» ·
          <span className="ml-1">
            Маленькие действия каждый день → большая перемена
          </span>
          <p className="mt-2">Created by <span className="font-bold text-white">Zhenis Magzhan</span></p>
        </div>
      </footer>
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <Card className="border-dashed">
      <CardContent className="py-16 text-center space-y-4">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
          <Leaf className="size-7" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold">Начни с одной привычки</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Не пытайся изменить всё сразу. Выбери одно маленькое действие,
            которое хочешь делать каждый день, и отметь его сегодня.
          </p>
        </div>
        <Button onClick={onAdd} className="gap-1.5">
          <Plus className="size-4" />
          Добавить первую привычку
        </Button>
      </CardContent>
    </Card>
  );
}
