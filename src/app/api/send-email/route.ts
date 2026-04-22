import { NextResponse } from "next/server";
import { getUnosendSession } from "@/lib/session/get-session";
import { prependEmailPreheader } from "@/lib/session/preheader-html";
import { sendUnosendEmail } from "@/lib/unosend/client";
import type { UnosendSendEmailRequest } from "@/lib/unosend/types";
import { UnosendClientError } from "@/lib/unosend/errors";
import { sendEmailJsonSchema } from "@/lib/validation/compose";
import { renderReactEmailTemplate } from "@/lib/react-email/registry";
import { isReactEmailTemplateId } from "@/lib/react-email/meta";

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = sendEmailJsonSchema.safeParse(json);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid request";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
  const input = parsed.data;

  let session;
  try {
    session = await getUnosendSession();
  } catch {
    return NextResponse.json({ ok: false, error: "Server session is not configured." }, { status: 500 });
  }

  const apiKey = session.apiKey?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { ok: false, code: "SESSION_MISSING", error: "No UnoSend session. Add your API key." },
      { status: 401 }
    );
  }

  let html = input.html?.trim() || undefined;
  let text = input.text?.trim() || undefined;

  if (input.contentMode === "react-email" && input.reactEmail) {
    const tid = input.reactEmail.templateId;
    if (!isReactEmailTemplateId(tid)) {
      return NextResponse.json({ ok: false, error: "Unknown React Email template." }, { status: 400 });
    }
    try {
      const rendered = await renderReactEmailTemplate(tid, input.reactEmail.props);
      html = rendered.html;
      text = text ?? rendered.text;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to render template";
      return NextResponse.json({ ok: false, error: msg }, { status: 400 });
    }
  }

  if (html && input.preheader?.trim()) {
    html = prependEmailPreheader(html, input.preheader);
  }

  if (!html && !text) {
    return NextResponse.json(
      { ok: false, error: "Email must include HTML and/or plain text." },
      { status: 400 }
    );
  }

  const payload: UnosendSendEmailRequest = {
    from: input.from,
    to: input.to,
    subject: input.subject,
    html,
    text,
    cc: input.cc?.length ? input.cc : undefined,
    bcc: input.bcc?.length ? input.bcc : undefined,
    reply_to: input.replyTo,
    scheduled_at: input.scheduledAt,
    tracking: input.tracking,
    priority: input.priority,
  };

  try {
    const data = await sendUnosendEmail(apiKey, payload);
    return NextResponse.json({ ok: true, data });
  } catch (e) {
    if (e instanceof UnosendClientError && e.code === "UNAUTHORIZED") {
      session.destroy();
      await session.save();
      return NextResponse.json(
        { ok: false, code: "SESSION_INVALID", error: e.message },
        { status: 401 }
      );
    }
    if (e instanceof UnosendClientError) {
      const status =
        e.code === "BAD_REQUEST" || e.code === "UNPROCESSABLE"
          ? 400
          : e.code === "FORBIDDEN"
            ? 403
            : e.code === "RATE_LIMIT"
              ? 429
              : e.code === "NETWORK"
                ? 502
                : e.status >= 400 && e.status < 600
                  ? e.status
                  : 502;
      return NextResponse.json({ ok: false, code: e.code, error: e.message }, { status });
    }
    return NextResponse.json({ ok: false, error: "Unexpected server error." }, { status: 500 });
  }
}
