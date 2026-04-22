import { prependEmailPreheader } from "@/lib/session/preheader-html";

export function buildComposePreviewHtml(html: string, preheader: string): string {
  const h = html.trim();
  if (!h) return "";
  return prependEmailPreheader(h, preheader);
}

export function scheduledLocalToIso(date: Date, timeHHmm: string): string | null {
  const raw = timeHHmm.trim() || "09:00";
  const [hStr, mStr] = raw.split(":");
  const hours = Number(hStr);
  const minutes = Number(mStr);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
    return null;
  }
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  const t = d.getTime();
  return Number.isNaN(t) ? null : d.toISOString();
}
