import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

// DELETE /api/checkins/[date]?habitId=...
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ date: string }> }
) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date } = await params;
  const { searchParams } = new URL(req.url);
  const habitId = searchParams.get("habitId");

  if (!habitId) {
    return NextResponse.json({ error: "habitId required" }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "date must be YYYY-MM-DD" }, { status: 400 });
  }

  // Проверяем владение привычкой
  const owned = await db.habit.findFirst({ where: { id: habitId, userId } });
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.checkIn.deleteMany({ where: { habitId, date } });
  return NextResponse.json({ ok: true });
}
