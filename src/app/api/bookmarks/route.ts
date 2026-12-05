import { db } from "@/db";
import { bookmarks, topics, subjects } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  const learnerId = new URL(request.url).searchParams.get("learnerId") ?? "";
  if (!learnerId) return Response.json({ bookmarks: [] });
  await ensureSeeded();
  const rows = await db
    .select({ topicId: bookmarks.topicId, title: topics.title, slug: topics.slug, subjectSlug: subjects.slug, subjectName: subjects.name })
    .from(bookmarks)
    .innerJoin(topics, eq(bookmarks.topicId, topics.id))
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .where(eq(bookmarks.learnerId, learnerId))
    .orderBy(desc(bookmarks.createdAt));
  return Response.json({ bookmarks: rows });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const learnerId = String(body.learnerId ?? "").slice(0, 120);
    const topicId = Number(body.topicId);
    if (!learnerId || !Number.isInteger(topicId)) return Response.json({ error: "Invalid request" }, { status: 400 });
    await ensureSeeded();
    if (body.remove) {
      await db.delete(bookmarks).where(and(eq(bookmarks.learnerId, learnerId), eq(bookmarks.topicId, topicId)));
      return Response.json({ ok: true, bookmarked: false });
    }
    await db.insert(bookmarks).values({ learnerId, topicId }).onConflictDoNothing();
    return Response.json({ ok: true, bookmarked: true });
  } catch {
    return Response.json({ error: "Unable to update bookmark" }, { status: 500 });
  }
}
