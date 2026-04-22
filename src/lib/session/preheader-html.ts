/**
 * Injects a hidden preheader block at the start of HTML for inbox preview snippets.
 * Escapes text for safe insertion into HTML body.
 */
export function escapeHtmlText(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function prependEmailPreheader(html: string, preheader: string | undefined): string {
  const p = preheader?.trim();
  if (!p) return html;
  const safe = escapeHtmlText(p);
  const block = `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:transparent;width:0;height:0;opacity:0;">${safe}</div>`;
  return `${block}${html}`;
}
