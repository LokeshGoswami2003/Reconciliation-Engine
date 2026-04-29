# Transaction Reconciliation Engine

Node.js implementation of the crypto transaction reconciliation assignment. It ingests bundled `user_transactions.csv` and `exchange_transactions.csv` files, flags data quality issues instead of dropping bad rows, reconciles records with configurable tolerances, persists each run, and exposes a small React UI for demonstrating what the backend is doing.

## What is in the repo

- `server/`: Express API, CSV ingestion, normalization, matching engine, run persistence, tests
- `client/`: minimal React console for triggering `/reconcile` and inspecting the report
- `server/data/`: bundled sample CSV inputs
- `server/storage/`: generated JSON and CSV outputs for each run

## Setup

### 1. Install dependencies

```bash
cd server
npm install
```

```bash
cd client
npm install
```

### 2. Build the client

```bash
cd client
npm run build
```

### 3. Start the server

```bash
cd server
npm start
```

Open `http://localhost:3000`.

The Express server serves the built React app from `client/dist`, so you only need one process for the integrated demo.

## Local development

### Backend

```bash
cd server
npm start
```

### Frontend

```bash
cd client
npm run dev
```

Vite runs on its own dev port and proxies `/health`, `/reconcile`, and `/report` to `http://localhost:3000`.

## Tests

```bash
cd server
npm test
```

## Run from the CLI

```bash
cd server
npm run reconcile
```

## API

### `POST /reconcile`

Optional JSON body:

```json
{
  "timestampToleranceSeconds": 300,
  "quantityTolerancePct": 0.01
}
```

### `GET /report/:runId`

Fetch the full JSON report for a run.

### `GET /report/:runId?format=csv`

Download the CSV report for a run.

### `GET /report/:runId/summary`

Fetch counts only.

### `GET /report/:runId/unmatched`

Fetch only unmatched report rows.

## Configuration

Supported without code changes:

- `TIMESTAMP_TOLERANCE_SECONDS` default: `300`
- `QUANTITY_TOLERANCE_PCT` default: `0.01`
- `ALLOWED_ORIGINS` comma-separated list for CORS when frontend and backend are deployed on different origins
- `VITE_API_BASE_URL` frontend API base URL for separate frontend deployment

Examples:

```bash
TIMESTAMP_TOLERANCE_SECONDS=600
QUANTITY_TOLERANCE_PCT=0.05
ALLOWED_ORIGINS=https://recon-ui.example.com,https://staging-recon-ui.example.com
```

```bash
VITE_API_BASE_URL=https://recon-api.example.com
```

## Deployment

### Option A: simplest deployment, one origin

Use this when you want the least moving parts.

1. Build the client:
   ```bash
   cd client
   npm run build
   ```
2. Deploy the `server/` app.
3. Ensure `client/dist` is present in the deployed filesystem.
4. Start the server with:
   ```bash
   npm start
   ```

In this mode, Express serves both the API and the frontend. You usually do not need special CORS configuration because browser requests are same-origin.

### Option B: deploy frontend and backend separately

Use this when the client is on a static host like Vercel or Netlify and the API is on Render, Railway, Fly.io, etc.

#### Backend

Set:

```bash
ALLOWED_ORIGINS=https://your-frontend-domain.com
```

You can include multiple origins as a comma-separated list.

#### Frontend

Set:

```bash
VITE_API_BASE_URL=https://your-backend-domain.com
```

Then build and deploy:

```bash
cd client
npm run build
```

That makes the frontend call the hosted API instead of assuming same-origin routes.

## Current project decisions

- Persistence is file-backed under `server/storage` instead of MongoDB. The assignment says MongoDB is preferred, but I kept the project zero-setup for demo and review. The saved run shape mirrors what would naturally map to collections or documents later.
- Bad rows are never dropped. Invalid rows are captured during ingestion, included in the ingestion audit, and also surfaced in the final report as unmatched rows with reasons.
- Asset matching is case-insensitive and includes basic alias normalization such as `Bitcoin` -> `BTC`, `Ethereum` -> `ETH`, and `XBT` -> `BTC`.
- Type matching handles the opposite-perspective rule from the prompt: exchange `TRANSFER_IN` may reconcile against user `TRANSFER_OUT`.
- Matching is greedy by best candidate score. It works well for the sample assignment and keeps behavior easy to explain, though for larger or denser datasets I would consider a bipartite matching strategy to reduce order sensitivity.
- The frontend is intentionally barebones. It is meant to explain the backend run, not decorate it.

## Notes for reviewers

- Reports are persisted as both JSON and CSV per run.
- The UI shows run config, report summary, row-level outcomes, and ingestion quality issues separately so it is easier to explain the backend pipeline during review.
- If you deploy the frontend separately from the API, make sure both `ALLOWED_ORIGINS` and `VITE_API_BASE_URL` are set together.
