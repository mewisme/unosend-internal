import * as z from "zod";

const emailSchema = z.string().email();

const SPLIT_RE = /[,;\n\r]+/g;

export function parseRecipientList(raw: string | undefined | null): string[] {
  if (!raw?.trim()) return [];
  const parts = raw
    .split(SPLIT_RE)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    const lower = p.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    out.push(p);
  }
  return out;
}

export function validateRecipientList(
  raw: string | undefined,
  label: string
): { ok: true; emails: string[] } | { ok: false; error: string } {
  const emails = parseRecipientList(raw);
  if (emails.length === 0) return { ok: true, emails: [] };
  for (const e of emails) {
    const r = emailSchema.safeParse(e);
    if (!r.success) {
      return { ok: false, error: `Invalid ${label} address: ${e}` };
    }
  }
  return { ok: true, emails };
}
