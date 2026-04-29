# Reasoning

## Ingestion

The CSVs are parsed into normalized transaction records plus the untouched original row. Validation checks required IDs, timestamps, type, asset, quantity, optional numeric fields, and duplicate IDs within a source. Rows with validation errors remain in the run and appear in the report as unmatched with explicit reasons.

## Matching

Matching is one-to-one. For each valid user row, the engine scores unused valid exchange rows using normalized asset, mapped type, timestamp proximity, and quantity proximity. The best candidate is then classified:

- `Matched` when asset/type match and timestamp/quantity are inside tolerance.
- `Conflicting` when a plausible best candidate exists but timestamp or quantity is outside tolerance.
- `Unmatched` when no useful candidate exists or a row failed ingestion validation.

The default tolerance values are `300` seconds and `0.01%`, but both can be changed by environment variable or the `/reconcile` request body.

## Report Shape

Each report row keeps both original source rows where available, row numbers, transaction IDs, category, reason, and match metrics. This makes the report useful for both machine consumption and human investigation.

## Storage Choice

MongoDB was requested as a preference, not a hard requirement. I chose file-backed persistence for this submission so anyone can run it immediately without setting up the db services. The storage boundary is isolated in `server/src/store.js`, so swapping it for MongoDB would mainly replace that module with run/report collections.

## Fixture Outcome With Defaults

The bundled data produces:

- `21` matched rows
- `1` conflicting row (`USR-012` vs `EXC-1012`, quantity outside `0.01%`)
- `4` user-only rows, all caused by duplicate or invalid user data
- `3` exchange-only rows, including the counterpart for the invalid user timestamp and two rows absent from the user file
