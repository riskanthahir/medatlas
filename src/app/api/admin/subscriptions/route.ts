import { db } from "@/db";
import { subscriptions } from "@/db/schema";
import { desc, eq, ilike, or } from "drizzle-orm";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  await ensureSeeded();
  const q = new URL(request.url).searchParams.get("q")?.trim().toLowerCase();
  const rows = await db
    .select()
    .from(subscriptions)
    .where(q ? or(ilike(subscriptions.email, `%${q}%`), ilike(subscriptions.plan, `%${q}%`), ilike(subscriptions.status, `%${q}%`), ilike(subscriptions.offerCode, `%${q}%`)) : undefined)
    .orderBy(desc(subscriptions.createdAt))
    .limit(200);
  return Response.json({
    subscriptions: rows.map((item) => ({
      id: item.id,
      email: item.email,
      plan: item.plan,
      billing: item.billing,
      amount: item.amount,
      discount: item.discount,
      offerCode: item.offerCode,
      status: item.status,
      createdAt: item.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const body = await request.json();
    const id = Number(body.id);
    const action = String(body.action ?? "");
    if (!Number.isInteger(id) || id <= 0) return Response.json({ error: "Invalid subscription id." }, { status: 400 });
    if (action !== "cancel" && action !== "reactivate") return Response.json({ error: "Unknown action." }, { status: 400 });
    await ensureSeeded();
    await db.update(subscriptions).set({ status: action === "cancel" ? "cancelled" : "active" }).where(eq(subscriptions.id, id));
    return Response.json({ ok: true, status: action === "cancel" ? "cancelled" : "active" });
  } catch {
    return Response.json({ error: "Update failed." }, { status: 500 });
  }
}
