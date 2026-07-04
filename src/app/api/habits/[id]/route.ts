import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

// PATCH /api/habits/[id] — обновить привычку
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  // Проверяем что привычка принадлежит текущему пользователю
  const owned = await db.habit.findFirst({ where: { id, userId } });
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { title, type, identity, dailyGoal, unit, twoMinute, color, archived } = body ?? {};

  const data: Record<string, unknown> = {};
  if (typeof title === "string") data.title = title.trim();
  if (type === "BUILD" || type === "QUIT") data.type = type;
  if (identity !== undefined) data.identity = identity?.trim() || null;
  if (dailyGoal !== undefined)
    data.dailyGoal =
      typeof dailyGoal === "number" && dailyGoal > 0 ? Math.floor(dailyGoal) : null;
  if (unit !== undefined) data.unit = unit?.trim() || null;
  if (twoMinute !== undefined) data.twoMinute = twoMinute?.trim() || null;
  if (typeof color === "string") data.color = color;
  if (typeof archived === "boolean") data.archived = archived;

  const updated = await db.habit.update({ where: { id }, data });
  return NextResponse.json(updated);
}

// DELETE /api/habits/[id] — удалить привычку
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const owned = await db.habit.findFirst({ where: { id, userId } });
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.habit.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
