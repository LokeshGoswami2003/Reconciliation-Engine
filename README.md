# Transaction Reconciliation Engine

Node.js implementation of the crypto transaction reconciliation assignment. It ingests the bundled user and exchange CSV files, flags data quality issues, matches transactions with configurable tolerances, persists each run, and exposes a small browser UI for demonstrating the API.

## Setup

```bash
cd client
npm install
npm run build
```

```bash
cd server
npm install
npm start
```

Open `http://localhost:3000` for the built demo client.

For local frontend development:

```bash
cd client
npm run dev
```

Vite runs the React app and proxies `/reconcile`, `/report`, and `/health` to the backend on `http://localhost:3000`.

Run tests:

```bash
cd server
npm test
```

Run a reconciliation from the CLI:

```bash
cd server
npm run reconcile
```

## API

- `POST /reconcile`
  - Optional JSON body:
    ```json
    {
      "timestampToleranceSeconds": 300,
      "quantityTolerancePct": 0.01
    }
    ```
- `GET /report/:runId`
- `GET /report/:runId?format=csv`
- `GET /report/:runId/summary`
- `GET /report/:runId/unmatched`

Environment variable defaults are also supported:

- `TIMESTAMP_TOLERANCE_SECONDS`, default `300`
- `QUANTITY_TOLERANCE_PCT`, default `0.01`

## Key Decisions

- Persistence is file-backed JSON/CSV under `server/storage` so the assignment runs locally without requiring MongoDB setup. The stored shape mirrors database collections: run metadata, source ingestion stats, quality issues, and report rows.
- The client is organized as a React app under `client/src`, with UI components, API helpers, and shared types split into separate modules for readability.
- Bad rows are never silently dropped. They are included as unmatched rows with a `Data quality issue` reason.
- `bitcoin`, `Bitcoin`, and `BTC` normalize to `BTC`; common ETH/MATIC aliases are included too.
- Exchange `TRANSFER_IN` is treated as equivalent to user `TRANSFER_OUT`, matching the assignment's opposite-perspective rule.
- The CSV report is available through `GET /report/:runId?format=csv`; JSON endpoints are kept for the React demo UI and easier inspection.
