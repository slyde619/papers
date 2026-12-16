# Backend handoff

The app is frontend-only. Every screen runs on mock data so it can be clicked through end to end.
The table below lists each spot to wire up.

## Where the seams are

| File | What it does now | What it needs |
|---|---|---|
| `src/lib/data.ts` | Reads (`getSession`, `getUser`, `getReceiptWithHistory`, `listReceipts`) from fixtures | Real queries. Keep the signatures; pages call these during render. |
| `src/lib/actions.ts` | Writes (sign-in code, verify code, sign out, profile, issue, scan save, transfer, load more). Validates with zod, then fakes success | Server actions or API calls returning the same `Result` shape (`{ ok: true, ... }` or `{ ok: false, error, field? }`). `field` highlights the input. |
| `src/lib/mock/extract.ts` | Fakes the AI receipt reader, streaming a fixed receipt | An endpoint that takes the downscaled data-URL image and streams an object matching `src/lib/extract-schema.ts`. Swap the hook for `useObject` from `@ai-sdk/react`. |
| `src/app/app/r/[id]/pdf-button.tsx` | Shows a "not connected" toast | A route that renders `src/lib/pdf/receipt-pdf.tsx` (server-only, reads `assets/fonts`). |
| `src/lib/mock/` | Fixtures and the fake extractor | Delete once the above are real. |

## Rules the UI assumes

- Types live in `src/lib/types.ts`. Money is in minor units.
- Auth: email plus 6-digit one-time code. Signed-out visits to `/app/*` should go to `/welcome?next=...` (first visit) or `/signin?next=...`. There is no route guard right now.
- A receipt is visible to its owner, its issuer, and anyone in its history (`canView` in `data.ts`). The public `/verify/[id]` page masks emails.
- `intact` on a receipt means its SHA-256 fingerprint (ID, issuer, source, currency, items, totals, purchase time; ownership excluded) still matches.
- Transfers must be a conditional update ("only if I still own it") so double taps can't transfer twice.
- Emails go out on issue (to the customer) and on transfer (to the new owner).
