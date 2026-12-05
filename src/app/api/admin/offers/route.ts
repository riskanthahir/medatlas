import { db } from "@/db";
import { offers } from "@/db/schema";
import { asc, eq, sql } from "drizzle-orm";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  await ensureSeeded();
  const rows = await db.select().from(offers).orderBy(asc(offers.createdAt));
  return Response.json({
    offers: rows.map((item) => ({
      id: item.id,
      code: item.code,
      type: item.type,
      value: item.value,
      maxUses: item.maxUses,
      used: item.used,
      expiresAt: item.expiresAt ? item.expiresAt.toISOString() : null,
      active: item.active,
      description: item.description,
      createdAt: item.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return Response.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const body = await request.json();
    const action = String(body.action ?? "create");
    if (action === "toggle" || action === "delete") {
      const id = Number(body.id);
      if (!Number.isInteger(id) || id <= 0) return Response.json({ error: "Invalid offer id." }, { status: 400 });
      await ensureSeeded();
      if (action === "delete") {
        await db.delete(offers).where(eq(offers.id, id));
        return Response.json({ ok: true, deleted: id });
      }
      const [row] = await db.select({ active: offers.active }).from(offers).where(eq(offers.id, id)).limit(1);
      if (!row) return Response.json({ error: "Offer not found." }, { status: 404 });
      await db.update(offers).set({ active: !row.active }).where(eq(offers.id, id));
      return Response.json({ ok: true, active: !row.active });
    }
    // Create
    const code = String(body.code ?? "").trim().toUpperCase().replace(/\s+/g, "");
    const type = body.type === "fixed" ? "fixed" : "percent";
    const value = Number(body.value);
    const maxUses = Number.isInteger(Number(body.maxUses)) && Number(body.maxUses) > 0 ? Number(body.maxUses) : 1000;
    if (!/^[A-Z0-9-]{3,24}$/.test(code)) return Response.json({ error: "Code must be 3-24 letters, numbers or dashes." }, { status: 400 });
    if (!Number.isFinite(value) || value <= 0) return Response.json({ error: "Value must be a positive number." }, { status: 400 });
    if (type === "percent" && (value < 5 || value > 90)) return Response.json({ error: "Percent must be between 5 and 90." }, { status: 400 });
    if (type === "fixed" && value > 500) return Response.json({ error: "Fixed value must be $500 or less." }, { status: 400 });
    const expiresAtRaw = String(body.expiresAt ?? "").trim();
    const expiresAt = expiresAtRaw ? new Date(`${expiresAtRaw}T23:59:59`) : null;
    if (expiresAt && Number.isNaN(expiresAt.getTime())) return Response.json({ error: "Invalid expiry date." }, { status: 400 });
    await ensureSeeded();
    const [existing] = await db.select({ id: offers.id }).from(offers).where(eq(offers.code, code)).limit(1);
    if (existing) return Response.json({ error: "That offer code already exists." }, { status: 409 });
    const [row] = await db
      .insert(offers)
      .values({ code, type, value, maxUses, expiresAt, active: true, description: String(body.description ?? "").slice(0, 140) })
      .returning();
    return Response.json({ ok: true, offer: row });
  } catch {
    return Response.json({ error: "Offer operation failed." }, { status: 500 });
  }
}
