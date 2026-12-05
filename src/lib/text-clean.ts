const DISCLAIMER = /(?:\bdisclaimer\b|\bmedical disclaimer\b|\bnot medical advice\b|\bnot a substitute for (?:clinical judgement|professional medical advice|medical advice|current local protocols)\b|\beducational (?:content|purposes) only\b|\bfor informational purposes only\b|\bnot clinically reviewed\b|\bclinically reviewed\b|\bclinical review\b|\bclinical editorial review\b|\beditorial review\b|\bverify against\b|\bverify with current\b|\bverify [^.]*guidelines\b|\bcheck current (?:local )?(?:guidance|guidelines|recommendations)\b|\bcheck [^.]*clinical guidance\b|\bconsult (?:a |your |qualified )?clinicians?\b|\bconsult [^.]*guidance\b|\bfollow [^.]*current guidelines\b|\bfollow (?:current|local) (?:guidance|guidelines)\b|\bno card is charged\b|\bno payment is taken\b|\bno card details are stored\b|\bpayments are simulated\b|\bsimulated in this preview\b|\bpreview billing environment\b|\bsecure checkout demo\b|\bnot a cited source\b|\bsource-linked material may be incomplete\b|\bmay not cover every subtopic\b|\bout of date\b)/i;

const SKIP_KEYS = new Set([
  "url", "sourceUrl", "svg", "key", "id", "correctIndex",
  "tone", "kind", "license", "exam", "difficulty", "blooms",
]);

/** Removes explicit disclaimer/caveat sentences while keeping other text intact. */
export function stripDisclaimers(text: string): string {
  if (!DISCLAIMER.test(text)) return text;
  const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g) ?? [text];
  const cleaned = sentences
    .filter((sentence) => !DISCLAIMER.test(sentence))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned;
}

/** Recursively cleans generated content without touching URLs or SVG markup. */
export function cleanTextDeep<T>(value: T): T {
  if (typeof value === "string") {
    if (
      value.includes("<svg") ||
      /^https?:\/\//.test(value) ||
      value.startsWith("/images/") ||
      value.startsWith("/")
    ) return value as T;
    return stripDisclaimers(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => cleanTextDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      result[key] = SKIP_KEYS.has(key) ? child : cleanTextDeep(child);
    }
    return result as unknown as T;
  }
  return value;
}
