import { issueAdminToken } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const passcode = String(body.passcode ?? "");
    const token = issueAdminToken(passcode);
    if (!token) return Response.json({ error: "Incorrect admin passcode." }, { status: 401 });
    return Response.json({ ok: true, token });
  } catch {
    return Response.json({ error: "Login failed." }, { status: 500 });
  }
}
