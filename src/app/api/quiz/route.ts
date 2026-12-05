import { db } from "@/db";
import { quizAttempts, studyEvents } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const learnerId = String(body.learnerId ?? "").slice(0, 120);
    const score = Number(body.score);
    const total = Number(body.total);
    if (!learnerId || !Number.isFinite(score) || !Number.isFinite(total) || total < 1) {
      return Response.json({ error: "Invalid attempt" }, { status: 400 });
    }
    await ensureSeeded();
    const answers = Array.isArray(body.answers) ? body.answers.map((value: unknown) => Number(value) || 0) : [];
    const topicId = Number.isInteger(Number(body.topicId)) && Number(body.topicId) > 0 ? Number(body.topicId) : null;
    const [attempt] = await db
      .insert(quizAttempts)
      .values({ learnerId, topicId, scope: String(body.scope ?? "topic").slice(0, 40), score, total, answers })
      .returning();
    await db.insert(studyEvents).values({ learnerId, topicId, kind: "quiz", minutes: Math.max(2, Math.round(total * 1.5)) });
    return Response.json({ ok: true, attempt });
  } catch {
    return Response.json({ error: "Unable to save quiz attempt" }, { status: 500 });
  }
}
