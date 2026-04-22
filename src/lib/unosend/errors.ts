import type { UnosendErrorBody } from "@/lib/unosend/types";

export type UnosendClientErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "BAD_REQUEST"
  | "NOT_FOUND"
  | "UNPROCESSABLE"
  | "RATE_LIMIT"
  | "SERVER_ERROR"
  | "NETWORK"
  | "UNKNOWN";

export class UnosendClientError extends Error {
  readonly status: number;
  readonly code: UnosendClientErrorCode;
  readonly unosendCode?: string;

  constructor(opts: {
    message: string;
    status: number;
    code: UnosendClientErrorCode;
    unosendCode?: string;
  }) {
    super(opts.message);
    this.name = "UnosendClientError";
    this.status = opts.status;
    this.code = opts.code;
    this.unosendCode = opts.unosendCode;
  }
}

function mapStatusToCode(status: number): UnosendClientErrorCode {
  if (status === 401) return "UNAUTHORIZED";
  if (status === 403) return "FORBIDDEN";
  if (status === 404) return "NOT_FOUND";
  if (status === 400) return "BAD_REQUEST";
  if (status === 422) return "UNPROCESSABLE";
  if (status === 429) return "RATE_LIMIT";
  if (status >= 500) return "SERVER_ERROR";
  return "UNKNOWN";
}

function userFacingMessage(status: number, bodyMessage?: string): string {
  if (bodyMessage && bodyMessage.trim()) return bodyMessage.trim();
  if (status === 401) return "Invalid or expired API key.";
  if (status === 403) return "This API key is not allowed to perform that action.";
  if (status === 404) return "The requested resource was not found.";
  if (status === 429) return "Rate limit exceeded. Try again in a moment.";
  if (status >= 500) return "UnoSend had a temporary error. Try again shortly.";
  return "Something went wrong talking to UnoSend.";
}

export async function parseUnosendErrorResponse(
  status: number,
  text: string
): Promise<UnosendClientError> {
  let bodyMessage: string | undefined;
  let unosendCode: string | undefined;
  try {
    const json = JSON.parse(text) as UnosendErrorBody;
    bodyMessage = json.error?.message ?? json.message;
    unosendCode = json.error?.code;
  } catch {
    // ignore
  }
  return new UnosendClientError({
    status,
    code: mapStatusToCode(status),
    message: userFacingMessage(status, bodyMessage),
    unosendCode,
  });
}
