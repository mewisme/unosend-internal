import "server-only";

import type {
  UnosendSendEmailRequest,
  UnosendSendEmailResponseData,
  UnosendWrappedSuccess,
} from "@/lib/unosend/types";
import { parseUnosendErrorResponse, UnosendClientError } from "@/lib/unosend/errors";

function apiBase(): string {
  return (process.env.UNOSEND_API_BASE ?? "https://api.unosend.co").replace(/\/$/, "");
}

function timeoutMs(): number {
  const n = Number(process.env.UNOSEND_REQUEST_TIMEOUT_MS ?? 25_000);
  return Number.isFinite(n) && n > 1000 ? n : 25_000;
}

function devLog(message: string, extra?: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "development") return;
  if (extra) {
    console.info(`[unosend] ${message}`, extra);
  } else {
    console.info(`[unosend] ${message}`);
  }
}

async function unosendFetch(
  apiKey: string,
  path: string,
  init: RequestInit & { json?: unknown } = {}
): Promise<Response> {
  const { json, ...rest } = init;
  const url = `${apiBase()}${path.startsWith("/") ? path : `/${path}`}`;
  const started = Date.now();
  const headers = new Headers(rest.headers);
  headers.set("Authorization", `Bearer ${apiKey}`);
  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(url, {
      ...rest,
      headers,
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      signal: AbortSignal.timeout(timeoutMs()),
    });
  } catch (e) {
    devLog("fetch failed", { path, name: e instanceof Error ? e.name : "unknown" });
    throw new UnosendClientError({
      status: 0,
      code: "NETWORK",
      message: "Could not reach UnoSend. Check your network and try again.",
    });
  }
  devLog("response", {
    path,
    ms: Date.now() - started,
    status: res.status,
  });
  return res;
}

function normalizeSendResponse(json: unknown): UnosendSendEmailResponseData {
  if (
    json &&
    typeof json === "object" &&
    "success" in json &&
    (json as UnosendWrappedSuccess).success === true &&
    "data" in json
  ) {
    return (json as UnosendWrappedSuccess).data;
  }
  if (json && typeof json === "object") {
    return json as UnosendSendEmailResponseData;
  }
  return {};
}

/** Lightweight authenticated probe (list endpoint). */
export async function validateUnosendApiKey(apiKey: string): Promise<void> {
  const res = await unosendFetch(apiKey, "/emails?limit=1", { method: "GET" });
  if (!res.ok) {
    const text = await res.text();
    throw await parseUnosendErrorResponse(res.status, text);
  }
}

export async function sendUnosendEmail(
  apiKey: string,
  body: UnosendSendEmailRequest
): Promise<UnosendSendEmailResponseData> {
  const res = await unosendFetch(apiKey, "/emails", {
    method: "POST",
    json: body,
  });
  const text = await res.text();
  if (!res.ok) {
    throw await parseUnosendErrorResponse(res.status, text);
  }
  try {
    return normalizeSendResponse(JSON.parse(text));
  } catch {
    throw new UnosendClientError({
      status: res.status,
      code: "UNKNOWN",
      message: "Unexpected response from UnoSend.",
    });
  }
}
