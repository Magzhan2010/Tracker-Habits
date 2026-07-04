import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/auth";

// GET /api/reflection?date=YYYY-MM-DD
export async function GET(req: NextRequest) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date") ?? new Date().toISOString().slice(0, 10);

  const r = await db.reflection.findFirst({ where: { userId, date } });
  return NextResponse.json(r ?? null);
}

// POST /api/reflection — upsert рефлексии
export async function POST(req: NextRequest) {
  let userId: string;
  try {
    userId = await requireUserId();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { date, wins, improve, learnings } = body ?? {};

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "date must be YYYY-MM-DD" }, { status: 400 });
  }

  // У одного пользователя одна рефлексия на день.
  const existing = await db.reflection.findFirst({ where: { userId, date } });

  const reflection = existing
    ? await db.reflection.update({
        where: { id: existing.id },
        data: {
          wins: wins ?? null,
          improve: improve ?? null,
          learnings: learnings ?? null,
        },
      })
    : await db.reflection.create({
        data: {
          userId,
          date,
          wins: wins ?? null,
          improve: improve ?? null,
          learnings: learnings ?? null,
        },
      });

  return NextResponse.json(reflection);
}
