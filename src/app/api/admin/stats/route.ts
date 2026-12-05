import { db } from "@/db";
import { sql } from "drizzle-orm";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {

  const subsResult = await db.execute(sql`
    select id, email, plan, billing, amount, discount, offer_code, status, created_at
    from subscriptions order by created_at desc limit 50`);
  const allSubs = (subsResult.rows as Array<Record<string, unknown>>)
    .map((row) => ({
      id: Number(row.id),
      email: String(row.email),
      plan: String(row.plan),
      billing: String(row.billing),
      amount: Number(row.amount),
      discount: Number(row.discount),
      offerCode: String(row.offer_code ?? ""),
      status: String(row.status),
      createdAt: new Date(row.created_at as string | Date).toISOString(),
    }));
  const active = allSubs.filter((item) => item.status === "active");
  const mrr = active.reduce((sum, item) => sum + (item.billing === "annual" ? Math.round(item.amount / 12) : item.amount), 0);

  const learnerResult = await db.execute(sql`
    select count(distinct learner_id)::int as n
    from (
      select learner_id from subscriptions
      union select learner_id from topic_progress
      union select learner_id from quiz_attempts
      union select learner_id from bookmarks
    ) u`);
  const learners = Number((learnerResult.rows as Array<{ n: number | string }>)[0]?.n ?? 0);

  const contentResult = await db.execute(sql`
    select (select count(*) from topics)::int as topics,
           (select count(*) from notes)::int as notes,
           (select count(*) from questions)::int as questions,
           (select count(*) from clinical_cases)::int as cases`);
  const content = (contentResult.rows as Array<Record<string, number | string>>)[0] ?? { topics: 0, notes: 0, questions: 0, cases: 0 };

  const offerResult = await db.execute(sql`
    select count(*)::int as total,
           count(*) filter (where active = true)::int as active_count,
           coalesce(sum(used), 0)::int as used
    from offers`);
  const offerRow = (offerResult.rows as Array<Record<string, number | string>>)[0] ?? { total: 0, active_count: 0, used: 0 };

  return Response.json({
    activeSubscriptions: active.length,
    totalSubscriptions: allSubs.length,
    mrr,
    arr: mrr * 12,
    learners,
    topics: Number(content.topics),
    notes: Number(content.notes),
    questions: Number(content.questions),
    cases: Number(content.cases),
    offers: { total: Number(offerRow.total), active: Number(offerRow.active_count), used: Number(offerRow.used) },
    recentSubscriptions: allSubs.slice(0, 10),
  });
  } catch {
    return Response.json({ error: "Stats unavailable." }, { status: 500 });
  }
}
