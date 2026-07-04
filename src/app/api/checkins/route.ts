import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

// GET /api/checkins?from=YYYY-MM-DD&to=YYYY-MM-DD
// Возвращает все отметки текущего пользователя в диапазоне.
export async function GET(req: NextRequest) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const to = searchParams.get("to");
  const from = searchParams.get("from");

  const toDate = to ? new Date(to) : new Date();
  const fromDate = from
    ? new Date(from)
    : new Date(toDate.getTime() - 365 * 24 * 60 * 60 * 1000);

  if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
    return NextResponse.json({ error: "invalid date range" }, { status: 400 });
  }

  const fromStr = fromDate.toISOString().slice(0, 10);
  const toStr = toDate.toISOString().slice(0, 10);

  const checkIns = await db.checkIn.findMany({
    where: {
      date: { gte: fromStr, lte: toStr },
      habit: { userId },
    },
    include: { habit: { select: { id: true, type: true } } },
  });
  return NextResponse.json(checkIns);
}

// POST /api/checkins — upsert отметки за день.
export async function POST(req: NextRequest) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { habitId, date, value, completed, note } = body ?? {};

  if (!habitId || typeof habitId !== "string") {
    return NextResponse.json({ error: "habitId required" }, { status: 400 });
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "date must be YYYY-MM-DD" }, { status: 400 });
  }

  // Проверяем что привычка принадлежит пользователю
  const habit = await db.habit.findFirst({ where: { id: habitId, userId } });
  if (!habit) return NextResponse.json({ error: "habit not found" }, { status: 404 });

  let finalValue = typeof value === "number" ? Math.max(0, Math.floor(value)) : 0;
  let finalCompleted = !!completed;

  if (habit.dailyGoal && habit.dailyGoal > 0) {
    finalCompleted = finalValue >= habit.dailyGoal;
  } else {
    finalValue = finalCompleted ? 1 : 0;
  }

  const checkIn = await db.checkIn.upsert({
    where: { habitId_date: { habitId, date } },
    update: { value: finalValue, completed: finalCompleted, note: note ?? null },
    create: {
      habitId,
      date,
      value: finalValue,
      completed: finalCompleted,
      note: note ?? null,
    },
  });

  return NextResponse.json(checkIn);
}
