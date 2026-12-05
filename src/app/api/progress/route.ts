import { db } from "@/db";
import { studyEvents, topicProgress } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  const learnerId = new URL(request.url).searchParams.get("learnerId") ?? "";
  if (!learnerId) return Response.json({ completed: [], count: 0 });
  await ensureSeeded();
  const rows = await db.select({ topicId: topicProgress.topicId }).from(topicProgress).where(and(eq(topicProgress.learnerId, learnerId), eq(topicProgress.completed, true)));
  return Response.json({ completed: rows.map((row) => row.topicId), count: rows.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const learnerId = String(body.learnerId ?? "").slice(0, 120);
    const topicId = Number(body.topicId);
    if (!learnerId || !Number.isInteger(topicId)) return Response.json({ error: "Invalid request" }, { status: 400 });
    await ensureSeeded();
    const completed = body.completed === false ? false : true;
    await db
      .insert(topicProgress)
      .values({ learnerId, topicId, completed })
      .onConflictDoUpdate({
        target: [topicProgress.learnerId, topicProgress.topicId],
        set: { completed, updatedAt: sql`now()` },
      });
    await db.insert(studyEvents).values({ learnerId, topicId, kind: completed ? "topic_completed" : "topic_reopened", minutes: Number(body.minutes) || 8 });
    return Response.json({ ok: true, completed });
  } catch {
    return Response.json({ error: "Unable to save progress" }, { status: 500 });
  }
}
