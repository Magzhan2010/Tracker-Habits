"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/habits/user-menu";
import {
  Leaf,
  Flame,
  TrendingUp,
  CalendarDays,
  Target,
  ArrowLeft,
  Trophy,
  Skull,
} from "lucide-react";
import { getColor, type HabitType } from "@/lib/habits/types";
import { cn } from "@/lib/utils";

interface StatsResponse {
  user: { habitsCount: number };
  today: { done: number; total: number };
  last30: { completionRate: number; possible: number; done: number };
  streaks: {
    currentMax: number;
    currentMaxHabitId: string | null;
    allTimeLongest: number;
  };
  daysTracked: number;
  breakdown: { build: number; quit: number };
  habitStats: Array<{
    id: string;
    title: string;
    type: HabitType;
    color: string;
    identity: string | null;
    dailyGoal: number | null;
    unit: string | null;
    currentStreak: number;
    done30: number;
    possible30: number;
    completionRate30: number;
    total30: number;
    totalCheckIns: number;
  }>;
}

async function fetchStats(): Promise<StatsResponse> {
  const r = await fetch("/api/stats");
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

export default function ProfilePage() {
  const { data: session } = useSession();
  const { data: stats, isLoading } = useQuery<StatsResponse>({
    queryKey: ["stats"],
    queryFn: fetchStats,
  });

  const name = session?.user?.name || "Пользователь";
  const email = session?.user?.email || "";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border/40 bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm hover:opacity-80"
          >
            <ArrowLeft className="size-4" />
            <span>Назад к трекеру</span>
          </Link>
          <UserMenu variant="profile" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl w-full px-4 sm:px-6 py-8 space-y-8 flex-1">
        {/* Profile header */}
        <div className="flex items-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500 text-xl font-semibold">
            {name
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{name}</h1>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
        </div>

        {/* Большие цифры */}
        <section className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Привычек всего"
            value={isLoading ? "—" : String(stats?.user.habitsCount ?? 0)}
            sub={
              !isLoading && stats
                ? `${stats.breakdown.build} формирую · ${stats.breakdown.quit} избавляюсь`
                : ""
            }
            icon={<Leaf className="size-4 text-emerald-500" />}
            loading={isLoading}
          />
          <StatCard
            label="Сегодня выполнено"
            value={
              isLoading
                ? "—"
                : `${stats?.today.done ?? 0} / ${stats?.today.total ?? 0}`
            }
            sub={!isLoading && stats ? "отметок за день" : ""}
            icon={<Target className="size-4 text-amber-500" />}
            loading={isLoading}
          />
          <StatCard
            label="Лучшая серия"
            value={
              isLoading ? "—" : `${stats?.streaks.allTimeLongest ?? 0}`
            }
            sub={!isLoading && stats ? "дн. подряд за всё время" : ""}
            icon={<Trophy className="size-4 text-orange-500" />}
            loading={isLoading}
          />
          <StatCard
            label="% за 30 дней"
            value={isLoading ? "—" : `${stats?.last30.completionRate ?? 0}%`}
            sub={
              !isLoading && stats
                ? `${stats?.last30.done} из ${stats?.last30.possible}`
                : ""
            }
            icon={<TrendingUp className="size-4 text-teal-500" />}
            loading={isLoading}
          />
        </section>

        {/* Дополнительные метрики */}
        <section className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/50">
            <CardContent className="pt-6 flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-orange-500/15 text-orange-500">
                <Flame className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {isLoading ? "—" : stats?.streaks.currentMax ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  текущая серия (макс. из привычек)
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-6 flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-violet-500/15 text-violet-500">
                <CalendarDays className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {isLoading ? "—" : stats?.daysTracked ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  дней с хотя бы одной отметкой
                </p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="pt-6 flex items-center gap-4">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                <Leaf className="size-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {isLoading ? "—" : stats?.breakdown.build ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  формируемых привычек
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Список привычек со статистикой */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold tracking-tight">
              Мои привычки
            </h2>
            <Button size="sm" variant="outline" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="size-3.5 mr-1.5" />
                К трекеру
              </Link>
            </Button>
          </div>

          {isLoading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          ) : !stats || stats.habitStats.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                Пока нет привычек.{" "}
                <Link
                  href="/dashboard"
                  className="text-emerald-500 hover:underline"
                >
                  Добавь первую →
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {stats.habitStats.map((h) => (
                <HabitStatCard key={h.id} habit={h} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-border/40 py-4 mt-auto">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center text-xs text-muted-foreground">
          Профиль · Atomic Tracker
        </div>
      </footer>
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
  loading,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <Card className="border-border/50">
      <CardContent className="pt-5">
        <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
          {icon}
          <span>{label}</span>
        </div>
        <p className="text-3xl font-bold tracking-tight">
          {loading ? <Skeleton className="h-9 w-16" /> : value}
        </p>
        {sub ? (
          <p className="text-xs text-muted-foreground mt-1">{sub}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function HabitStatCard({
  habit,
}: {
  habit: StatsResponse["habitStats"][number];
}) {
  const scheme = getColor(habit.color);
  const isQuit = habit.type === "QUIT";
  return (
    <Card className={cn("border-border/50 overflow-hidden relative")}>
      <div className={cn("absolute inset-y-0 left-0 w-1", scheme.cellL4)} />
      <CardHeader className="pl-5 pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <CardTitle className="text-base leading-tight flex items-center gap-1.5">
              {isQuit ? (
                <Skull className="size-3.5 text-rose-500" />
              ) : (
                <Leaf className={cn("size-3.5", scheme.text)} />
              )}
              {habit.title}
            </CardTitle>
            {habit.identity ? (
              <p className={cn("text-xs italic", scheme.text)}>
                «Я — {habit.identity}»
              </p>
            ) : null}
          </div>
          <div
            className={cn(
              "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs",
              habit.currentStreak > 0
                ? "bg-orange-500/15 text-orange-500"
                : "bg-muted text-muted-foreground"
            )}
          >
            <Flame className="size-3" />
            <span className="font-semibold">{habit.currentStreak}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pl-5 pt-0 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">За 30 дней</span>
          <span className={cn("font-mono font-semibold", scheme.text)}>
            {habit.done30} / {habit.possible30}
            {habit.dailyGoal && habit.unit
              ? ` · ${habit.total30} ${habit.unit}`
              : ""}
          </span>
        </div>
        <Progress
          value={habit.completionRate30}
          className={cn("h-1.5")}
        />
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{habit.completionRate30}% выполнение</span>
          <span>всего отмечено: {habit.totalCheckIns}</span>
        </div>
      </CardContent>
    </Card>
  );
}
