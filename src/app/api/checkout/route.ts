import Stripe from "stripe";
import { db } from "@/db";
import { offers, subscriptions } from "@/db/schema";
import { and, eq, isNull, or, sql, gt } from "drizzle-orm";
import { PLANS } from "@/lib/plans";
import { ensureSeeded } from "@/lib/seed";

/**
 * Checkout entry point. When STRIPE_SECRET_KEY is configured this creates a
 * Stripe Checkout Session and stores a pending subscription; otherwise it
 * completes a simulated checkout so the full flow works in the sandbox.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const planKey = String(body.plan ?? "");
    const plan = PLANS.find((item) => item.key === planKey);
    if (!plan) return Response.json({ error: "Unknown plan." }, { status: 400 });
    const billing = body.billing === "annual" ? "annual" : "monthly";
    const learnerId = String(body.learnerId ?? "").slice(0, 120);
    const email = (String(body.email ?? "").trim().slice(0, 200) || "guest@medatlas.app").toLowerCase();
    if (!learnerId) return Response.json({ error: "learnerId is required." }, { status: 400 });
    const base = billing === "annual" ? plan.annual : plan.price;

    let discount = 0;
    let offerCode = "";
    if (typeof body.offerCode === "string" && body.offerCode.trim()) {
      await ensureSeeded();
      const [offer] = await db.select().from(offers).where(eq(offers.code, body.offerCode.trim().toUpperCase())).limit(1);
      const now = new Date();
      const valid = offer && offer.active && (offer.expiresAt === null || offer.expiresAt.getTime() > now.getTime()) && offer.used < offer.maxUses;
      if (!valid) return Response.json({ error: "The offer code is not valid for this checkout." }, { status: 400 });
      discount = offer.type === "percent" ? Math.round((base * offer.value) / 100) : Math.min(offer.value, base);
      offerCode = offer.code;
    }
    const price = Math.max(0, base - discount);
    const origin = request.headers.get("origin") ?? "http://localhost:3000";

    const secret = process.env.STRIPE_SECRET_KEY;
    if (secret && price > 0) {
      await ensureSeeded();
      const stripe = new Stripe(secret);
      const [row] = await db
        .insert(subscriptions)
        .values({ email, learnerId, plan: planKey, billing, amount: price, offerCode, discount, status: "pending" })
        .returning();
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        client_reference_id: String(row.id),
        line_items: [
          {
            price_data: { currency: "usd", product_data: { name: `MedAtlas ${plan.name} plan (${billing})` }, unit_amount: price * 100 },
            quantity: 1,
          },
        ],
        success_url: `${origin}/account?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/pricing?checkout=cancelled`,
      });
      return Response.json({ stripe: true, url: session.url, price, discount, offerCode, subscriptionId: row.id });
    }

    // Simulated checkout (no STRIPE_SECRET_KEY configured).
    await ensureSeeded();
    if (offerCode) {
      await db.update(offers).set({ used: sql`${offers.used} + 1` }).where(eq(offers.code, offerCode));
    }
    const [row] = await db
      .insert(subscriptions)
      .values({ email, learnerId, plan: planKey, billing, amount: price, offerCode, discount, status: "active" })
      .returning();
    return Response.json({ stripe: false, url: "/account?checkout=success", price, discount, offerCode, subscriptionId: row.id });
  } catch {
    return Response.json({ error: "Checkout could not be completed." }, { status: 500 });
  }
}
