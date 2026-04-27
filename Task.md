## Assignment

You are given two sources of transaction data for the same crypto account, one exported by the user and one exported by the exchange. They represent the same activity but **will not match perfectly**.

Your task is to build a **Transaction Reconciliation Engine** in Node.js, that ingests both datasets, matches transactions across them, and produces a structured reconciliation report.

This is a real problem we solve at scale. We want to see how you think about edge cases, data quality, and system design, not just whether you can make something work.

## Data

You will receive two CSV files(attached below):

- `user_transactions.csv`: transactions as reported/imported by the user
- `exchange_transactions.csv`: the export from the exchange

Each file has the following columns:

**Note:** The data has been intentionally made messy. Do not assume the files are clean.


## What You Need to Build

### 1. Ingestion

- Parse both CSVs and store them in a database (preferably MongoDB)
- Handle and log data quality issues.
- Do **not** silently drop bad rows, flag them with a reason

### 2. Matching Engine

Write a matching algorithm that pairs transactions from the user file with transactions from the exchange file.

A match should be determined using a **configurable tolerance** for:

- **Timestamp:** ± configurable window (e.g. 5 minutes by default)
- **Quantity:** ± configurable tolerance (e.g. 0.01% by default)
- **Type:** must match exactly (or map equivalents, see below)
- **Asset:** must match (case-insensitive, handle common aliases like `BTC` = `Bitcoin`)

> Type mapping to handle: `TRANSFER_IN` on the exchange may appear as `TRANSFER_OUT` on the user side (same transaction, opposite perspective). Your engine should handle this.
> 

### 3. Reconciliation Report

Produce a report (again in CSV format) with the following categories:

- **Matched:** paired successfully across both sources
- **Conflicting:** matched by ID or proximity, but key fields (quantity, timestamp) differ beyond tolerance
- **Unmatched (User only):** present in user file, not found in exchange file
- **Unmatched (Exchange only):** present in exchange file, not found in user file

Each entry in the report should include the original rows from both sides (where applicable), the category according to above logic and a reason for the categorization.

### 4. API

Expose the following REST endpoints:

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/reconcile` | Trigger reconciliation run (accepts optional config overrides for tolerance) |
| `GET` | `/report/:runId` | Fetch the full reconciliation report for a run |
| `GET` | `/report/:runId/summary` | Fetch just the counts: matched, conflicting, unmatched |
| `GET` | `/report/:runId/unmatched` | Fetch only unmatched rows with reasons |

## Configuration

The matching tolerances should be **configurable without code changes,** via environment variables, a config file, or request body parameters on `/reconcile`. At minimum:

- `TIMESTAMP_TOLERANCE_SECONDS` (default: 300)
- `QUANTITY_TOLERANCE_PCT` (default: 0.01)

## Submission

- Add a [README.md](http://README.md) file explaining the setup. Also include key decisions that you have taken with respect to the project about unclear requirements in the assignment.

### Notes

1. Think of this assignment as a production grade project. Using best practices, writing clean code etc. will fetch you additional points.
2. Do think well about how you want to design your database schemas.
3. We care about the usage of version control and the way you structure(and name) your commits!