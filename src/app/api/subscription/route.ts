import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  const learnerId = new URL(request.url).searchParams.get("learnerId") ?? "";
  if (!learnerId) return Response.json({ subscriptions: [] });
  await ensureSeeded();
  const rows = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.learnerId, learnerId))
    .orderBy(desc(subscriptions.createdAt));
  return Response.json({
    subscriptions: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const learnerId = String(body.learnerId ?? "").slice(0, 120);
    if (!learnerId) return Response.json({ error: "Missing learner" }, { status: 400 });
    await ensureSeeded();
    const latest = (
      await db.select().from(subscriptions).where(eq(subscriptions.learnerId, learnerId)).orderBy(desc(subscriptions.createdAt)).limit(1)
    )[0];

    if (body.action === "cancel") {
      if (!latest) return Response.json({ error: "No active subscription" }, { status: 404 });
      await db.update(subscriptions).set({ status: "cancelled" }).where(and(eq(subscriptions.id, latest.id), eq(subscriptions.learnerId, learnerId)));
      return Response.json({ ok: true, status: "cancelled" });
    }

    if (body.action === "reactivate") {
      if (!latest) return Response.json({ error: "No subscription" }, { status: 404 });
      await db.update(subscriptions).set({ status: "active" }).where(and(eq(subscriptions.id, latest.id), eq(subscriptions.learnerId, learnerId)));
      return Response.json({ ok: true, status: "active" });
    }

    if (body.action === "update") {
      if (!latest) return Response.json({ error: "No subscription" }, { status: 404 });
      const billing = body.billing === "annual" ? "annual" : "monthly";
      const amount = Number(body.amount) > 0 ? Number(body.amount) : latest.amount;
      await db.update(subscriptions).set({ billing, amount, status: "active" }).where(eq(subscriptions.id, latest.id));
      return Response.json({ ok: true, status: "active", billing, amount });
    }

    return Response.json({ error: "Unknown action" }, { status: 400 });
  } catch {
    return Response.json({ error: "Unable to update subscription" }, { status: 500 });
  }
}
