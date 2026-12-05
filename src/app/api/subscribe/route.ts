import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { PLANS, PER_SUBJECT_PRICE } from "@/lib/plans";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const planKey = String(body.plan ?? "free");
    const plan = PLANS.find((item) => item.key === planKey);
    if (!plan) return Response.json({ error: "Unknown plan" }, { status: 400 });
    const billing = body.billing === "annual" ? "annual" : "monthly";
    const amount = billing === "annual" ? plan.annual : plan.price;
    const learnerId = String(body.learnerId ?? "").slice(0, 120);
    const email = String(body.email ?? "guest@medatlas.app").slice(0, 200);
    await ensureSeeded();
    const [row] = await db
      .insert(subscriptions)
      .values({ email, learnerId, plan: planKey, billing, amount: planKey === "subject" ? PER_SUBJECT_PRICE : amount, status: "active" })
      .returning();
    return Response.json({ ok: true, subscription: row });
  } catch {
    return Response.json({ error: "Unable to save subscription" }, { status: 500 });
  }
}
