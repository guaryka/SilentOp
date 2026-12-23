# SilentOp

**A trading calendar for prop-firm traders: every trading day at a glance.**

SilentOp turns the closed trades your MetaTrader EA reports into a clean P&L calendar. Green and red days, weekly totals, monthly and yearly stats, and every trade behind a day are one click away. It is built for funded and challenge accounts at firms like **The5ers** and **FTMO**.

---

## Features

### Calendar
- **Month view.** Monday–Friday grid. Each day is tinted green or red by net P&L and shows the P&L, trade count and win rate in the bottom-right corner. A weekly total column sits on the right.
- **Year view.** Twelve mini calendars. Colour strength scales with the size of the day, so big wins and big losses stand out. Click a month to open it.
- **Period stats.** Net P&L, trading days (green / red), win rate (per trade), average green / red day, best / worst day.
- **Day details.** Right-click a day and choose **View details** (tap on mobile) to see every trade, or **Export as image** for a share card of that day. Details show every trade: time, symbol, side, size, entry / exit and net P&L, plus volume and fees.
- **Quick navigation.** Previous / next, a month-and-year picker, and a *Today* button.
- **Size.** Move the pointer to the right edge of the screen to bring up a slider that makes the calendar bigger or smaller. The choice is remembered in the browser.

### Economic news
- **Weekly calendar.** The Forex Factory calendar with time, currency, impact, forecast and previous. The next release is highlighted with a countdown, and past weeks stay available.
- **Time zone.** Times follow your device. Click the time zone under the title to pick another one; the list can be searched by city, country or GMT offset. The choice is remembered in the browser.
- **Filter.** Tick the impact, event types and currencies you want to see. The choice is remembered in the browser.
- **Size.** The same slider as on the calendar. The list keeps its own size.
- **Works where Forex Factory is blocked.** Supabase downloads its weekly export every hour and the app only talks to Supabase. The export has no actual results, only forecast and previous.

### Accounts
- Add an account with a name, prop firm (The5ers or FTMO) and starting balance.
- Each account gets a unique, auto-generated **Account ID** that your EA uses to send trades.
- **Close an account** when it is blown or finished. It stays read-only with its full history, and new trades are rejected.
- **Delete an account** to remove it together with its entire trade history.

### Other
- Email / password sign-in with password reset (Supabase Auth).
- Light and dark themes.
- Responsive layout. The sidebar becomes a top bar on mobile.

---

## Tech stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, static export), React 19, TypeScript |
| Backend | [Supabase](https://supabase.com): Postgres, Auth, Row Level Security |
| UI | Hand-written CSS (`app/globals.css`), [lucide-react](https://lucide.dev) icons, Geist / Geist Mono fonts |
| Dates | [date-fns](https://date-fns.org) |
| Validation | [zod](https://zod.dev) (EA ingest API) |
| Hosting | GitHub Pages via GitHub Actions |

---

## Getting started

### 1. Requirements
- Node.js 24 (npm 11)
- A Supabase project

### 2. Install

```bash
npm install
```

### 3. Configure environment

Create `.env.local` in the project root. It is git-ignored:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...   # Supabase → Project Settings → API Keys → Publishable key
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...            # Secret key. Server-side only (EA ingest API). Never expose it.
```

> The publishable key is safe in the browser. Data is protected by Row Level Security. The secret key must never be committed or used in client code.

### 4. Set up the database

Run the SQL files in `supabase/migrations/` **in order** (`001` → `007`), either in the Supabase **SQL Editor** (role `postgres`) or with the CLI:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push
```

`007` also turns on the `http` and `pg_cron` extensions and starts the hourly news download. It ends with `Loaded N events` when the first download worked.

### 5. Run

```bash
npm run dev
```

Open **http://localhost:3000/SilentOp/**. The app is served under the `/SilentOp` base path.

| Route | Page |
|---|---|
| `/SilentOp/auth/` | Sign in |
| `/SilentOp/forgot-password/` | Password reset |
| `/SilentOp/calendar/` | Trading calendar |
| `/SilentOp/news/` | Economic news |
| `/SilentOp/accounts/` | Account management |

---

## Connecting your EA

Your EA sends each closed trade, or an array of them, to:

```
POST /api/v1/deals/closed
Content-Type: application/json
```

```json
{
  "AccountNumber": "<Account ID from the Accounts page>",
  "Ticket": "123456789",
  "Symbol": "XAUUSD",
  "Direction": "buy",
  "Lots": 0.5,
  "OpenPrice": 2350.1,
  "ClosePrice": 2358.4,
  "Profit": 415.0,
  "Commission": -3.5,
  "Swap": 0,
  "OpenTime": "2026-12-14T08:02:11Z",
  "CloseTime": "2026-12-14T09:47:30Z"
}
```

- `AccountNumber` must match an account's **Account ID**. Treat the ID as a secret: anyone who has it can post trades to that account.
- Trades are upserted on `(Ticket, account)`, so resending a trade updates it instead of duplicating it.
- Closed accounts reject new trades with `403`.
- camelCase keys (`accountNumber`, `closeTime`, …) are accepted too.

> **Note:** the GitHub Pages build is a static export, so the API route does **not** run there. To receive trades, deploy the app to a host that runs Next.js server code (e.g. Vercel) with `SUPABASE_SERVICE_ROLE_KEY` set.

---

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the static site and publishes `out/` to GitHub Pages.

Add these **repository secrets** (Settings → Secrets and variables → Actions):

| Secret | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase **publishable** key |

Only public values belong in the web build. Database passwords and secret keys must never be passed to `npm run build`.

---

## Project structure

```
app/
  (auth)/            Sign-in and password-reset pages
  (dashboard)/       Signed-in area: calendar/, news/, accounts/, shared layout with sidebar
  api/v1/deals/      EA ingest endpoint
  auth/callback/     Supabase auth redirect handler
  globals.css        Design tokens and all styles
components/
  calendar/          Month grid, year view, month picker, day drawer, data hook
  news/              News table, filter panel, time zone picker, data hook
  accounts/          Accounts table and dialogs
  auth/              Auth layout and inputs
  layout/            Sidebar
  ui/                Select, menu, modal, size slider, theme toggle
lib/
  calendar.ts        P&L grouping and period statistics
  news.ts            News filters, event types and grouping
  timezone.ts        Time zone list, search and clock
  context/           Selected-account context
  supabase/          Browser and server Supabase clients
supabase/migrations/ Database schema
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Build the static export into `out/` |
| `npm run lint` | Run ESLint |
