import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { todayISO, fromISODate, lastNDays, computeStreak } from "@/lib/habits/date";

// GET /api/stats — агрегированная статистика пользователя для профиля.
export async function GET() {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const habits = await db.habit.findMany({
    where: { userId, archived: false },
    include: { checkIns: { orderBy: { date: "asc" } } },
  });

  const today = todayISO();
  const last30 = lastNDays(30);

  const buildHabits = habits.filter((h) => h.type === "BUILD");
  const quitHabits = habits.filter((h) => h.type === "QUIT");

  // Сегодня: сколько выполнено
  const todayDone = habits.filter((h) =>
    h.checkIns.some((c) => c.date === today && c.completed)
  ).length;

  // За последние 30 дней: сколько % возможных отметок выполнено
  let possibleCheckIns30 = 0;
  let actualCheckIns30 = 0;
  for (const h of habits) {
    // Сколько дней из последних 30 привычка уже существовала
    const habitCreatedStr = h.createdAt.toISOString().slice(0, 10);
    for (const iso of last30) {
      if (iso >= habitCreatedStr && iso <= today) {
        possibleCheckIns30++;
        const ci = h.checkIns.find((c) => c.date === iso);
        if (ci?.completed) actualCheckIns30++;
      }
    }
  }
  const completionRate30 =
    possibleCheckIns30 > 0
      ? Math.round((actualCheckIns30 / possibleCheckIns30) * 100)
      : 0;

  // Самый длинный streak среди всех привычек
  let longestStreak = 0;
  let longestStreakHabitId: string | null = null;
  for (const h of habits) {
    const map = new Map<string, boolean>();
    for (const c of h.checkIns) if (c.completed) map.set(c.date, true);
    const s = computeStreak(map);
    if (s > longestStreak) {
      longestStreak = s;
      longestStreakHabitId = h.id;
    }
  }

  // Самый длинный streak за всё время (не только текущий) — простая реализация:
  // проходим по всем completed-датам и считаем максимальную непрерывную серию.
  let allTimeLongestStreak = 0;
  for (const h of habits) {
    const dates = h.checkIns
      .filter((c) => c.completed)
      .map((c) => c.date)
      .sort();
    let current = 0;
    let prev: string | null = null;
    for (const d of dates) {
      if (prev) {
        const diff = Math.round(
          (fromISODate(d).getTime() - fromISODate(prev).getTime()) /
            (24 * 60 * 60 * 1000)
        );
        if (diff === 1) current++;
        else if (diff === 0) {
          // тот же день — игнор
        } else current = 1;
      } else {
        current = 1;
      }
      if (current > allTimeLongestStreak) allTimeLongestStreak = current;
      prev = d;
    }
  }

  // Всего отмечено дней (уникальные даты с хотя бы одной выполненной привычкой)
  const uniqueDates = new Set<string>();
  for (const h of habits) {
    for (const c of h.checkIns) {
      if (c.completed) uniqueDates.add(c.date);
    }
  }

  // Статистика по каждой привычке
  const habitStats = habits.map((h) => {
    const map = new Map<string, boolean>();
    for (const c of h.checkIns) if (c.completed) map.set(c.date, true);
    const currentStreak = computeStreak(map);

    // За последние 30 дней
    let possible = 0;
    let done = 0;
    let total = 0;
    const habitCreatedStr = h.createdAt.toISOString().slice(0, 10);
    for (const iso of last30) {
      if (iso >= habitCreatedStr && iso <= today) {
        possible++;
        const ci = h.checkIns.find((c) => c.date === iso);
        if (ci?.completed) done++;
        if (ci) total += ci.value;
      }
    }
    return {
      id: h.id,
      title: h.title,
      type: h.type,
      color: h.color,
      identity: h.identity,
      dailyGoal: h.dailyGoal,
      unit: h.unit,
      currentStreak,
      done30: done,
      possible30: possible,
      completionRate30:
        possible > 0 ? Math.round((done / possible) * 100) : 0,
      total30: total,
      totalCheckIns: h.checkIns.filter((c) => c.completed).length,
    };
  });

  return NextResponse.json({
    user: { habitsCount: habits.length },
    today: { done: todayDone, total: habits.length },
    last30: {
      completionRate: completionRate30,
      possible: possibleCheckIns30,
      done: actualCheckIns30,
    },
    streaks: {
      currentMax: longestStreak,
      currentMaxHabitId: longestStreakHabitId,
      allTimeLongest: allTimeLongestStreak,
    },
    daysTracked: uniqueDates.size,
    breakdown: {
      build: buildHabits.length,
      quit: quitHabits.length,
    },
    habitStats,
  });
}
