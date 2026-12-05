import { createHmac, timingSafeEqual } from "crypto";

const ADMIN_SECRET = process.env.ADMIN_PASSCODE || "medatlas-admin";
const TOKEN_SALT = "medatlas-admin-token-v1";

function adminToken(passcode: string): string {
  return createHmac("sha256", TOKEN_SALT).update(passcode).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Issues the admin token when the passcode matches. */
export function issueAdminToken(passcode: string): string | null {
  return safeEqual(adminToken(passcode), adminToken(ADMIN_SECRET)) ? adminToken(ADMIN_SECRET) : null;
}

/** Verifies the Authorization: Bearer <token> header. */
export function isAdminAuthorized(request: Request): boolean {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return false;
  return safeEqual(token, adminToken(ADMIN_SECRET));
}

export const ADMIN_TOKEN_HINT = process.env.ADMIN_PASSCODE ? undefined : "medatlas-admin";
