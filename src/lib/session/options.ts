import type { SessionOptions } from "iron-session";

const COOKIE_NAME = "unosend_session";

function sessionPassword(): string {
  const p = process.env.SESSION_SECRET;
  if (!p || p.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set to a string of at least 32 characters (iron-session requirement)."
    );
  }
  return p;
}

/** Default ~1 month (30 days); iron-session uses this as cookie/session TTL. */
const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export function getSessionTtlSeconds(): number {
  const raw = process.env.SESSION_TTL_SECONDS;
  if (!raw) return DEFAULT_SESSION_TTL_SECONDS;
  const n = Number(raw);
  return Number.isFinite(n) && n > 60 ? n : DEFAULT_SESSION_TTL_SECONDS;
}

export function getIronSessionOptions(): SessionOptions {
  const isProd = process.env.NODE_ENV === "production";
  return {
    cookieName: COOKIE_NAME,
    password: sessionPassword(),
    ttl: getSessionTtlSeconds(),
    cookieOptions: {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
    },
  };
}
