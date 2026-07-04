import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth";
import { getColor } from "@/lib/habits/types";

// GET /api/habits — список всех привычек текущего пользователя (не архивных)
export async function GET() {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const habits = await db.habit.findMany({
    where: { userId, archived: false },
    orderBy: [{ type: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json(habits);
}

// POST /api/habits — создать привычку
export async function POST(req: NextRequest) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const {
    title,
    type = "BUILD",
    identity = null,
    dailyGoal = null,
    unit = null,
    twoMinute = null,
    color = "emerald",
  } = body ?? {};

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    return NextResponse.json({ error: "title обязателен" }, { status: 400 });
  }
  if (!["BUILD", "QUIT"].includes(type)) {
    return NextResponse.json({ error: "type must be BUILD or QUIT" }, { status: 400 });
  }
  getColor(color); // валидация цвета

  const habit = await db.habit.create({
    data: {
      userId,
      title: title.trim(),
      type,
      identity: identity?.trim() || null,
      dailyGoal:
        typeof dailyGoal === "number" && dailyGoal > 0 ? Math.floor(dailyGoal) : null,
      unit: unit?.trim() || null,
      twoMinute: twoMinute?.trim() || null,
      color,
    },
  });
  return NextResponse.json(habit, { status: 201 });
}
