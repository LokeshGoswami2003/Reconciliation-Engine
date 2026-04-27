const fs = require('fs/promises');
const { parse } = require('csv-parse/sync');
const { normalizeAsset, normalizeType } = require('./normalization');

const REQUIRED_COLUMNS = ['transaction_id', 'timestamp', 'type', 'asset', 'quantity', 'price_usd', 'fee', 'note'];

function parseNullableNumber(value) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : NaN;
}

function parseTimestamp(value) {
  if (!value || !String(value).trim()) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function validateRow(row, seenIds) {
  const issues = [];
  const transactionId = String(row.transaction_id || '').trim();
  const timestamp = parseTimestamp(row.timestamp);
  const quantity = parseNullableNumber(row.quantity);
  const priceUsd = parseNullableNumber(row.price_usd);
  const fee = parseNullableNumber(row.fee);
  const type = normalizeType(row.type);
  const asset = normalizeAsset(row.asset);

  if (!transactionId) {
    issues.push('Missing transaction_id');
  } else if (seenIds.has(transactionId)) {
    issues.push(`Duplicate transaction_id ${transactionId}`);
  }

  if (!timestamp) {
    issues.push('Invalid or missing timestamp');
  }

  if (!type) {
    issues.push('Missing type');
  }

  if (!asset) {
    issues.push('Missing asset');
  }

  if (!Number.isFinite(quantity)) {
    issues.push('Invalid or missing quantity');
  } else if (quantity <= 0) {
    issues.push('Quantity must be greater than zero');
  }

  if (priceUsd !== null && !Number.isFinite(priceUsd)) {
    issues.push('Invalid price_usd');
  }

  if (fee !== null && !Number.isFinite(fee)) {
    issues.push('Invalid fee');
  }

  if (transactionId) {
    seenIds.add(transactionId);
  }

  return {
    transactionId,
    timestamp,
    quantity,
    priceUsd,
    fee,
    type,
    asset,
    issues,
  };
}

async function ingestCsv(filePath, source) {
  const content = await fs.readFile(filePath, 'utf8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
  });

  const seenIds = new Set();
  const rows = records.map((row, index) => {
    const missingColumns = REQUIRED_COLUMNS.filter((column) => !(column in row));
    const normalized = validateRow(row, seenIds);
    const issues = [...missingColumns.map((column) => `Missing column ${column}`), ...normalized.issues];

    return {
      id: `${source}-${index + 1}`,
      source,
      rowNumber: index + 2,
      raw: row,
      normalized: {
        ...normalized,
        timestampIso: normalized.timestamp ? normalized.timestamp.toISOString() : null,
      },
      valid: issues.length === 0,
      issues,
    };
  });

  return {
    source,
    filePath,
    rows,
    qualityIssues: rows
      .filter((row) => row.issues.length > 0)
      .map((row) => ({
        source,
        rowNumber: row.rowNumber,
        transactionId: row.normalized.transactionId || null,
        issues: row.issues,
        raw: row.raw,
      })),
  };
}

module.exports = {
  ingestCsv,
};
