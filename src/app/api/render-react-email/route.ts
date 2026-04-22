import { NextResponse } from "next/server";
import * as z from "zod";
import { isReactEmailTemplateId } from "@/lib/react-email/meta";
import { renderReactEmailTemplate } from "@/lib/react-email/registry";

const bodySchema = z.object({
  templateId: z.string().min(1),
  props: z.record(z.string(), z.unknown()).default({}),
});

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid body" },
      { status: 400 }
    );
  }

  const { templateId, props } = parsed.data;
  if (!isReactEmailTemplateId(templateId)) {
    return NextResponse.json({ ok: false, error: "Unknown template id." }, { status: 400 });
  }

  try {
    const { html, text } = await renderReactEmailTemplate(templateId, props);
    return NextResponse.json({ ok: true, html, text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Render failed";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
