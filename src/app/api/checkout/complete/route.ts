import Stripe from "stripe";
import { db } from "@/db";
import { offers, subscriptions } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Stripe Checkout success redirect target. Verifies the session was paid and
 * activates the pending subscription. Returns ok for simulated checkouts,
 * which are already active.
 */
export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("session_id");
  if (!sessionId) return Response.json({ ok: true, simulated: true });
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) return Response.json({ ok: true, simulated: true });
  try {
    const stripe = new Stripe(secret);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "paid") {
      const id = Number(session.client_reference_id);
      if (Number.isInteger(id) && id > 0) {
        await db.update(subscriptions).set({ status: "active" }).where(eq(subscriptions.id, id));
        const [sub] = await db.select().from(subscriptions).where(eq(subscriptions.id, id)).limit(1);
        if (sub?.offerCode) {
          await db.update(offers).set({ used: sql`${offers.used} + 1` }).where(eq(offers.code, sub.offerCode));
        }
      }
    }
    return Response.json({ ok: true, status: session.payment_status });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
