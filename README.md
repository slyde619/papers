# Papers

Receipts that move with the thing you bought. A business issues a receipt to a customer's email, the owner can pass it on when they sell or gift the item, and anyone can check a receipt by its ID or QR code.

The app is frontend-only for now and runs on mock data. [BACKEND.md](BACKEND.md) lists what needs wiring up.

## Run it

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Open http://localhost:3000.

| Command | |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build && pnpm start` | Production build. The service worker only registers in production. |
| `pnpm lint` | ESLint |

## Routes

- `/`: landing page
- `/verify`, `/verify/[id]`: public receipt check (emails are masked)
- `/welcome`, `/signin`: onboarding and email sign-in with a one-time code
- `/app`: receipts list, plus `issue`, `scan`, `verify`, `account` and `r/[id]` for a single receipt

## Layout

- `src/app`: routes
- `src/components`: UI, grouped by area (`landing`, `app`, `verify`, `pdf`, `ui`)
- `src/lib`: types, data reads (`data.ts`), writes (`actions.ts`), validation, PDF template
- `src/lib/mock`: fixtures and the fake receipt reader (delete once the backend is connected)
- `assets/fonts`: TTF fonts for server-side PDF rendering

Built with Next.js 16, React 19, Tailwind CSS 4 and zod. This version of Next.js changes some APIs, so read `node_modules/next/dist/docs/` before you change framework code.
