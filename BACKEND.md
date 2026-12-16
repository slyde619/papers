# Backend

The app is now backed by MongoDB through Mongoose. Routes and server components read and write
the same collections; the screens keep their original validation and `Result` shapes.

## Setup

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

`MONGODB_URI` defaults to `mongodb://localhost:27017/recieptz_dev`.

## Models (`src/server/models`)

| Model | Collection | Shape |
|---|---|---|
| `User` | `users` | `id`, `email` (unique), `name`, `businessName`, `createdAt` |
| `Receipt` | `receipts` | `id` (`RCV-XXXX-XXXX`), `issuerUserId`, `issuerName`, `ownerEmail`, `source`, `currency`, embedded `items`, `subtotal`, `tax`, `total`, `purchasedAt`, `note`, `hash`, `createdAt` |
| `Transfer` | `transfers` | `id`, `receiptId`, `kind` (`issued`/`scanned`/`transferred`), `fromEmail`, `toEmail`, `note`, `createdAt` |
| `AuthCode` | `authcodes` | `email` (unique), hashed 6-digit code, `expiresAt` (TTL), `attempts`, `lastSendAt` |
| `Session` | `sessions` | hashed session token (TTL), `userId`, `email`, `expiresAt` |

`hash` is the SHA-256 fingerprint described in [src/lib/types.ts](src/lib/types.ts); it is recomputed
on every read (`intact`), and PDF downloads refuse altered receipts.

## Endpoints

| Method | Route | Notes |
|---|---|---|
| `POST` | `/api/auth/request-code` | Validates the email, stores a hashed code, emails it. Returns `devCode` only when no mail provider is configured. |
| `POST` | `/api/auth/verify-code` | Consumes the code, creates the user on first sign-in, sets the session cookie. |
| `POST` | `/api/auth/sign-out` | Deletes the session. |
| `GET` / `PATCH` | `/api/me` | Session user; `PATCH` updates `name` and `businessName`. |
| `GET` | `/api/receipts` | `tab=owned\|issued\|past`, `q`, `cursor`. Cursor pagination (`createdAt` + `id`). |
| `POST` | `/api/receipts` | Issues a receipt. Requires a business name; emails the customer. |
| `POST` | `/api/receipts/scan` | Saves a scanned receipt owned by the caller. |
| `GET` | `/api/receipts/[id]` | Public lookup with masked emails. |
| `POST` | `/api/receipts/[id]/transfer` | Conditional ownership update plus a history entry; returns `409` if the caller no longer owns it. |
| `GET` | `/api/receipts/[id]/pdf` | Signed-in owners/issuers/history viewers download the PDF. |
| `POST` | `/api/extract` | Receipt photo reader. OpenAI-compatible; configure `EXTRACT_API_KEY` / `EXTRACT_BASE_URL` / `EXTRACT_MODEL`. |

## Rules the UI assumes

- Types live in `src/lib/types.ts`. Money is in minor units.
- Auth: email plus a 6-digit one-time code. Signed-out visits to `/app/*` go to `/welcome?next=...`
  (no cookie) or `/signin?next=...` (expired cookie).
- A receipt is visible to its owner, its issuer, and anyone in its history (`canView` in `data.ts`).
  The public `/verify/[id]` page and `/api/receipts/[id]` mask emails.
- Transfers are a conditional update (`ownerEmail` must still be the caller) so double taps can't
  transfer twice.
- Emails go out on issue (to the customer) and on transfer (to the new owner). They are sent over
  SMTP with nodemailer (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`); without
  `SMTP_HOST` they are logged to the server console.
- Without `EXTRACT_API_KEY`, the scan screen reports that reading is not configured; the rest of the
  app is unaffected.
