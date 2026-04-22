import { NextResponse } from "next/server";
import { getUnosendSession } from "@/lib/session/get-session";
import { getSessionTtlSeconds } from "@/lib/session/options";
import { isPlausibleUnosendKey, maskUnosendApiKey } from "@/lib/session/mask-key";
import { validateUnosendApiKey } from "@/lib/unosend/client";
import { UnosendClientError } from "@/lib/unosend/errors";

export async function GET() {
  try {
    const session = await getUnosendSession();
    const key = session.apiKey?.trim();
    if (!key) {
      return NextResponse.json({
        authenticated: false,
        ttlSeconds: getSessionTtlSeconds(),
      });
    }
    return NextResponse.json({
      authenticated: true,
      maskedKey: maskUnosendApiKey(key),
      ttlSeconds: getSessionTtlSeconds(),
    });
  } catch {
    return NextResponse.json(
      { authenticated: false, error: "Server session is not configured." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }
  const apiKey = String((body as { apiKey?: string }).apiKey ?? "").trim();
  if (!isPlausibleUnosendKey(apiKey)) {
    return NextResponse.json(
      { ok: false, error: "API key must start with un_ and look complete." },
      { status: 400 }
    );
  }
  try {
    await validateUnosendApiKey(apiKey);
  } catch (e) {
    if (e instanceof UnosendClientError) {
      const status =
        e.code === "UNAUTHORIZED"
          ? 401
          : e.code === "FORBIDDEN"
            ? 403
            : e.code === "NETWORK"
              ? 502
              : e.status >= 400 && e.status < 600
                ? e.status
                : 502;
      return NextResponse.json({ ok: false, error: e.message }, { status });
    }
    return NextResponse.json({ ok: false, error: "Could not reach UnoSend." }, { status: 502 });
  }

  try {
    const session = await getUnosendSession();
    session.apiKey = apiKey;
    await session.save();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Server session is not configured (SESSION_SECRET)." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    maskedKey: maskUnosendApiKey(apiKey),
  });
}

export async function DELETE() {
  try {
    const session = await getUnosendSession();
    session.destroy();
    await session.save();
  } catch {
    return NextResponse.json({ ok: false, error: "Server session is not configured." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
