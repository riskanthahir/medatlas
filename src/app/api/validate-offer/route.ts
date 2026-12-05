import { db } from "@/db";
import { offers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeeded } from "@/lib/seed";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code ?? "").trim().toUpperCase();
    if (!code) return Response.json({ valid: false, reason: "Enter an offer code." });
    await ensureSeeded();
    const [offer] = await db.select().from(offers).where(eq(offers.code, code)).limit(1);
    if (!offer || !offer.active) return Response.json({ valid: false, reason: "This offer code is not available." });
    if (offer.expiresAt && offer.expiresAt.getTime() <= Date.now()) {
      return Response.json({ valid: false, reason: "This offer has expired." });
    }
    if (offer.used >= offer.maxUses) return Response.json({ valid: false, reason: "This offer has reached its usage limit." });
    return Response.json({
      valid: true,
      code: offer.code,
      type: offer.type,
      value: offer.value,
      description: offer.description,
      remaining: offer.maxUses - offer.used,
    });
  } catch {
    return Response.json({ valid: false, reason: "Could not validate the offer." });
  }
}
