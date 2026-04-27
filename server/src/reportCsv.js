const REPORT_COLUMNS = [
  'category',
  'reason',
  'user_row_number',
  'exchange_row_number',
  'user_transaction_id',
  'exchange_transaction_id',
  'user_timestamp',
  'exchange_timestamp',
  'user_type',
  'exchange_type',
  'user_asset',
  'exchange_asset',
  'user_quantity',
  'exchange_quantity',
  'user_price_usd',
  'exchange_price_usd',
  'user_fee',
  'exchange_fee',
  'timestamp_diff_seconds',
  'quantity_diff_pct',
  'user_note',
  'exchange_note',
];

function csvEscape(value) {
  if (value === null || value === undefined) {
    return '';
  }

  const text = String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function reportItemToFlatRow(item) {
  return {
    category: item.category,
    reason: item.reason,
    user_row_number: item.userRowNumber,
    exchange_row_number: item.exchangeRowNumber,
    user_transaction_id: item.userTransactionId,
    exchange_transaction_id: item.exchangeTransactionId,
    user_timestamp: item.user?.timestamp,
    exchange_timestamp: item.exchange?.timestamp,
    user_type: item.user?.type,
    exchange_type: item.exchange?.type,
    user_asset: item.user?.asset,
    exchange_asset: item.exchange?.asset,
    user_quantity: item.user?.quantity,
    exchange_quantity: item.exchange?.quantity,
    user_price_usd: item.user?.price_usd,
    exchange_price_usd: item.exchange?.price_usd,
    user_fee: item.user?.fee,
    exchange_fee: item.exchange?.fee,
    timestamp_diff_seconds: item.metrics?.timestampDiffSeconds,
    quantity_diff_pct: item.metrics?.quantityDiffPct,
    user_note: item.user?.note,
    exchange_note: item.exchange?.note,
  };
}

function toCsv(report) {
  const lines = [REPORT_COLUMNS.join(',')];

  report.forEach((item) => {
    const row = reportItemToFlatRow(item);
    lines.push(REPORT_COLUMNS.map((column) => csvEscape(row[column])).join(','));
  });

  return `${lines.join('\n')}\n`;
}

module.exports = {
  REPORT_COLUMNS,
  toCsv,
};
