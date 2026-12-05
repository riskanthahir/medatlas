import { getDashboard } from "@/lib/data";

export async function GET(request: Request) {
  const learnerId = new URL(request.url).searchParams.get("learnerId") ?? "";
  try {
    const data = await getDashboard(learnerId);
    return Response.json({
      ...data,
      attempts: data.attempts.map((attempt) => ({ ...attempt, createdAt: attempt.createdAt.toISOString() })),
      events: data.events.map((event) => ({ ...event, createdAt: event.createdAt.toISOString() })),
      bookmarked: data.bookmarked.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
      subscription: data.subscription ? { ...data.subscription, createdAt: data.subscription.createdAt.toISOString() } : null,
    });
  } catch {
    return Response.json({ error: "Unable to load dashboard" }, { status: 500 });
  }
}
