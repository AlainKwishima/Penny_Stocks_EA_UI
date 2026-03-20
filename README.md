# Penny Stocks EA UI

A Next.js 15 frontend for a penny-stocks trading assistant experience with dashboards, watchlists, alerts, market signals, and event-driven AI/email workflows.

## What This Project Includes

- Multi-page PSAA interface (scanner, watchlist, portfolio, risk, signals, backtesting, and more)
- Live/streaming market data support via Finnhub
- Auth flow with Better Auth
- MongoDB-backed user/watchlist data
- Inngest workflows for welcome emails and daily market summaries
- AI summarization support using Gemini models through Inngest

## Tech Stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui + Radix UI
- Better Auth
- MongoDB + Mongoose
- Inngest
- Nodemailer

## Project Root

This README applies to:

`C:\Users\Alain\Documents\new-projs\PSAA\frontend`

## Prerequisites

- Node.js 20+
- npm
- MongoDB (Atlas or local)
- Finnhub API key
- Gemini API key
- SMTP credentials for Nodemailer

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` in the project root:

```env
NODE_ENV=development
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Finnhub
NEXT_PUBLIC_FINNHUB_API_KEY=
# Optional server-side key fallback (if different from NEXT_PUBLIC_FINNHUB_API_KEY)
FINNHUB_API_KEY=

# Optional toggle for PSAA live data hook
NEXT_PUBLIC_USE_LIVE_DATA=true

# MongoDB
MONGODB_URI=

# Better Auth
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

# Gemini (used by Inngest AI steps)
GEMINI_API_KEY=

# Nodemailer (SMTP auth)
NODEMAILER_EMAIL=
NODEMAILER_PASSWORD=
```

3. Start the app:

```bash
npm run dev
```

4. In another terminal, start Inngest dev server:

```bash
npx inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

App URL: [http://localhost:3000](http://localhost:3000)

## NPM Scripts

- `npm run dev` - Run local dev server (Turbopack)
- `npm run build` - Production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test:db` - Validate MongoDB connection (`scripts/test-db.mjs`)

## API Endpoints

- `GET /api/psaa/health`
- `GET /api/psaa/signals`
- `POST /api/inngest` (served by Inngest handler)

## Notes

- If `NEXT_PUBLIC_FINNHUB_API_KEY` is missing, market/news features may be unavailable.
- If `MONGODB_URI` is missing, DB-dependent features and `npm run test:db` will fail.
- If Nodemailer and Gemini keys are not set, automated email/AI workflows will not run correctly.

## Repository

Remote configured as:

`https://github.com/AlainKwishima/Penny_Stocks_EA_UI.git`
