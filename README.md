# MARKET BRAIN V2

Production-ready Next.js dark institutional dashboard for Indian stock market traders and investors.

V2 introduces a real service architecture:

- Angel One SmartAPI provider
- Zerodha Kite Connect provider
- Fyers provider
- Live NIFTY, BANKNIFTY, FINNIFTY, and India VIX services
- FII/DII ingestion service
- OI, PCR, IV, and Max Pain calculation engine
- Gemini-powered news sentiment service
- Composite AI signal engine
- PostgreSQL storage layer
- Cron refresh endpoints/jobs
- WebSocket server for live updates

## Setup

```bash
npm install
cp .env.example .env
npm run db:generate
npm run dev
```

Set provider credentials in `.env`; the app displays configuration states until real provider connections return live market values.

## Runtime commands

```bash
npm run dev
npm run ws
npm run typecheck
npm run build
```

## API routes

- `GET /api/health`
- `GET /api/market`
- `GET /api/stocks?q=RELIANCE`
- `GET /api/fii-dii`
- `GET /api/options?symbol=NSE:NIFTY50-INDEX`
- `GET /api/news`
- `GET /api/signals?symbol=RELIANCE`
- `POST /api/cron/refresh?job=indices`
