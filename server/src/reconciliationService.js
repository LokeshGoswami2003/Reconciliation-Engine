const path = require('path');
const { randomUUID } = require('crypto');
const { resolveConfig } = require('./config');
const { ingestCsv } = require('./ingest');
const { reconcile } = require('./matcher');
const { saveRun } = require('./store');

const DEFAULT_USER_CSV = path.resolve(__dirname, '..', 'data', 'user_transactions.csv');
const DEFAULT_EXCHANGE_CSV = path.resolve(__dirname, '..', 'data', 'exchange_transactions.csv');

async function createReconciliationRun(overrides = {}) {
  const config = resolveConfig(overrides);
  const userCsvPath = overrides.userCsvPath || DEFAULT_USER_CSV;
  const exchangeCsvPath = overrides.exchangeCsvPath || DEFAULT_EXCHANGE_CSV;
  const [userIngest, exchangeIngest] = await Promise.all([
    ingestCsv(userCsvPath, 'user'),
    ingestCsv(exchangeCsvPath, 'exchange'),
  ]);
  const { report, summary } = reconcile(userIngest, exchangeIngest, config);
  const runId = randomUUID();
  const now = new Date().toISOString();

  const run = {
    runId,
    createdAt: now,
    config,
    sources: {
      userCsvPath,
      exchangeCsvPath,
    },
    ingestion: {
      user: {
        totalRows: userIngest.rows.length,
        validRows: userIngest.rows.filter((row) => row.valid).length,
        qualityIssues: userIngest.qualityIssues,
      },
      exchange: {
        totalRows: exchangeIngest.rows.length,
        validRows: exchangeIngest.rows.filter((row) => row.valid).length,
        qualityIssues: exchangeIngest.qualityIssues,
      },
    },
    summary,
    report,
  };

  return saveRun(run);
}

module.exports = {
  createReconciliationRun,
};
