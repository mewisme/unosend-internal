# UnoSend Mailer

Internal Next.js app to compose and send email through the [UnoSend](https://unosend.co) HTTP API. There is no database and no first-party authentication: each operator supplies their own UnoSend API key at runtime.

## Getting started

```bash
pnpm install
cp .env.example .env.local
# Edit .env.local — SESSION_SECRET must be ≥ 32 characters for iron-session.
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). On first visit you are prompted for an API key; after a successful check against UnoSend, the key is stored only in an **encrypted HttpOnly cookie** (never in `localStorage`, Zustand persistence, or any client-readable store).

## Architecture

```text
Browser (React UI)
  → same-origin fetch with credentials
    → Next.js Route Handlers (/api/session, /api/send-email, /api/render-react-email)
      → UnoSend REST API (Bearer API key from server session only)
```

- **UI**: App Router client page with shadcn/ui, Zustand for non-sensitive UI state only (tabs, authoring mode, dev diagnostics), Monaco for HTML, optional React Email templates rendered on the server.
- **Session**: `iron-session` seals `{ apiKey }` into a cookie the browser cannot read. The client only receives a **masked** fingerprint (`un_***…abcd`) from `GET /api/session`.
- **UnoSend integration**: All calls use `src/lib/unosend/client.ts` (`import "server-only"`). The browser never sees the UnoSend key after submit.

## Session and cookies

| Concern | Approach |
| --- | --- |
| Storage | Stateless encrypted cookie (`iron-session`), no Redis/DB |
| Flags | `httpOnly`, `secure` in production, `sameSite: 'lax'` |
| TTL | Default ~1 month (30 days); override with `SESSION_TTL_SECONDS` |
| Invalidation | `DELETE /api/session` (Forget), or automatic clear on UnoSend `401` from send |

`SESSION_SECRET` must be a strong random string **at least 32 characters** (library requirement).

## UnoSend API assumptions

- **Base URL**: `https://api.unosend.co` (override with `UNOSEND_API_BASE`).
- **Send**: `POST /emails` with JSON body fields we support: `from`, `to[]`, `subject`, optional `html`, `text`, `cc[]`, `bcc[]`, `reply_to`, `scheduled_at` (ISO 8601), `tracking`, `priority`, `headers`, etc. Only the subset used by the compose form is implemented; extend `UnosendSendEmailRequest` as needed.
- **Responses**: Some examples wrap payloads as `{ success, data }`; the client normalizes both shapes.
- **Preheader**: Public docs do not expose a dedicated preheader field. We inject a hidden preview block at the top of HTML when “Preview text” is set.
- **Session probe**: Saving a key calls `GET /emails?limit=1` to verify the Bearer token.

## Security notes

- Secrets stay **server-only**; route handlers read the session cookie and attach `Authorization: Bearer …` to UnoSend.
- HTML preview uses a **sandboxed iframe** (`sandbox=""`, no scripts).
- Server logs in development avoid printing API keys.
- Client error responses use normalized messages, not stack traces.

## PWA / service worker

**Not implemented.** Offline install and generic service workers add risk of stale shells or cached responses for session-backed routes. This tool is online-only; see the comment in `next.config.ts`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `SESSION_SECRET` | **Yes** (prod) | ≥ 32 chars; encrypts the session cookie |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical site URL for metadata, OG tags, sitemap |
| `NEXT_PUBLIC_ALLOW_INDEXING` | No | Set to `true` only if you want `robots` + metadata to allow indexing |
| `UNOSEND_API_BASE` | No | Default `https://api.unosend.co` |
| `UNOSEND_REQUEST_TIMEOUT_MS` | No | Outbound HTTP timeout (default `25000`) |
| `SESSION_TTL_SECONDS` | No | iron-session TTL (default 30 days / ~1 month) |

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build and serve |
| `pnpm lint` | ESLint |

## Stack

Next.js 16, React 19, Tailwind 4, shadcn/ui (Base UI), iron-session, Zod, Monaco Editor, React Email (`@react-email/render` on the server), Sonner toasts, next-themes.
