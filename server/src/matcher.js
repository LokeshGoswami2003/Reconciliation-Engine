const { typesAreEquivalent } = require('./normalization');

const CATEGORY = {
  MATCHED: 'Matched',
  CONFLICTING: 'Conflicting',
  UNMATCHED_USER: 'Unmatched (User only)',
  UNMATCHED_EXCHANGE: 'Unmatched (Exchange only)',
};

function timestampDiffSeconds(left, right) {
  if (!left || !right) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.abs(left.getTime() - right.getTime()) / 1000;
}

function quantityDiffPct(left, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    return Number.POSITIVE_INFINITY;
  }

  const denominator = Math.max(Math.abs(left), Math.abs(right), Number.EPSILON);
  return (Math.abs(left - right) / denominator) * 100;
}

function buildReason(parts) {
  return parts.filter(Boolean).join('; ');
}

function comparePair(userRow, exchangeRow, config) {
  const user = userRow.normalized;
  const exchange = exchangeRow.normalized;
  const timestampDiff = timestampDiffSeconds(user.timestamp, exchange.timestamp);
  const quantityDiff = quantityDiffPct(user.quantity, exchange.quantity);
  const assetMatches = user.asset === exchange.asset;
  const typeMatches = typesAreEquivalent(user.type, exchange.type);
  const withinTimestamp = timestampDiff <= config.timestampToleranceSeconds;
  const withinQuantity = quantityDiff <= config.quantityTolerancePct;
  const issues = [];

  if (!assetMatches) {
    issues.push(`asset differs (${user.asset || 'missing'} vs ${exchange.asset || 'missing'})`);
  }
  if (!typeMatches) {
    issues.push(`type differs (${user.type || 'missing'} vs ${exchange.type || 'missing'})`);
  }
  if (!withinTimestamp) {
    issues.push(`timestamp differs by ${Number.isFinite(timestampDiff) ? timestampDiff.toFixed(0) : 'unknown'}s`);
  }
  if (!withinQuantity) {
    issues.push(`quantity differs by ${Number.isFinite(quantityDiff) ? quantityDiff.toFixed(5) : 'unknown'}%`);
  }

  return {
    timestampDiff,
    quantityDiff,
    assetMatches,
    typeMatches,
    withinTimestamp,
    withinQuantity,
    isMatch: assetMatches && typeMatches && withinTimestamp && withinQuantity,
    issues,
  };
}

function scoreCandidate(userRow, exchangeRow) {
  const user = userRow.normalized;
  const exchange = exchangeRow.normalized;
  const timestampDiff = timestampDiffSeconds(user.timestamp, exchange.timestamp);
  const quantityDiff = quantityDiffPct(user.quantity, exchange.quantity);
  let score = 0;

  if (user.asset === exchange.asset) score += 1000;
  if (typesAreEquivalent(user.type, exchange.type)) score += 1000;
  if (Number.isFinite(timestampDiff)) score += Math.max(0, 600 - timestampDiff);
  if (Number.isFinite(quantityDiff)) score += Math.max(0, 100 - quantityDiff);

  return score;
}

function findBestCandidate(userRow, exchangeRows, usedExchangeIds) {
  const candidates = exchangeRows
    .filter((exchangeRow) => !usedExchangeIds.has(exchangeRow.id) && exchangeRow.valid)
    .map((exchangeRow) => ({
      exchangeRow,
      score: scoreCandidate(userRow, exchangeRow),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  return candidates[0]?.exchangeRow || null;
}

function toReportItem(category, reason, userRow = null, exchangeRow = null, metrics = {}) {
  return {
    category,
    reason,
    user: userRow ? userRow.raw : null,
    exchange: exchangeRow ? exchangeRow.raw : null,
    userRowNumber: userRow?.rowNumber ?? null,
    exchangeRowNumber: exchangeRow?.rowNumber ?? null,
    userTransactionId: userRow?.normalized.transactionId || null,
    exchangeTransactionId: exchangeRow?.normalized.transactionId || null,
    metrics,
  };
}

function reconcile(userIngest, exchangeIngest, config) {
  const report = [];
  const usedExchangeIds = new Set();
  const invalidUserRows = userIngest.rows.filter((row) => !row.valid);
  const validUserRows = userIngest.rows.filter((row) => row.valid);
  const invalidExchangeRows = exchangeIngest.rows.filter((row) => !row.valid);
  const validExchangeRows = exchangeIngest.rows.filter((row) => row.valid);

  invalidUserRows.forEach((row) => {
    report.push(toReportItem(CATEGORY.UNMATCHED_USER, `Data quality issue: ${row.issues.join('; ')}`, row));
  });

  validUserRows.forEach((userRow) => {
    const candidate = findBestCandidate(userRow, validExchangeRows, usedExchangeIds);

    if (!candidate) {
      report.push(toReportItem(CATEGORY.UNMATCHED_USER, 'No exchange transaction with comparable asset/type/timestamp/quantity was found', userRow));
      return;
    }

    const comparison = comparePair(userRow, candidate, config);
    usedExchangeIds.add(candidate.id);

    if (comparison.isMatch) {
      report.push(
        toReportItem(
          CATEGORY.MATCHED,
          buildReason([
            'Within configured tolerances',
            `timestamp diff ${comparison.timestampDiff.toFixed(0)}s`,
            `quantity diff ${comparison.quantityDiff.toFixed(5)}%`,
          ]),
          userRow,
          candidate,
          {
            timestampDiffSeconds: comparison.timestampDiff,
            quantityDiffPct: comparison.quantityDiff,
          }
        )
      );
    } else {
      report.push(
        toReportItem(
          CATEGORY.CONFLICTING,
          buildReason(['Best proximity candidate found, but outside tolerance', ...comparison.issues]),
          userRow,
          candidate,
          {
            timestampDiffSeconds: comparison.timestampDiff,
            quantityDiffPct: comparison.quantityDiff,
          }
        )
      );
    }
  });

  invalidExchangeRows.forEach((row) => {
    report.push(toReportItem(CATEGORY.UNMATCHED_EXCHANGE, `Data quality issue: ${row.issues.join('; ')}`, null, row));
  });

  validExchangeRows
    .filter((row) => !usedExchangeIds.has(row.id))
    .forEach((row) => {
      report.push(toReportItem(CATEGORY.UNMATCHED_EXCHANGE, 'No user transaction matched this exchange row', null, row));
    });

  const summary = report.reduce(
    (acc, item) => {
      if (item.category === CATEGORY.MATCHED) acc.matched += 1;
      if (item.category === CATEGORY.CONFLICTING) acc.conflicting += 1;
      if (item.category === CATEGORY.UNMATCHED_USER) acc.unmatchedUser += 1;
      if (item.category === CATEGORY.UNMATCHED_EXCHANGE) acc.unmatchedExchange += 1;
      return acc;
    },
    { matched: 0, conflicting: 0, unmatchedUser: 0, unmatchedExchange: 0 }
  );

  return {
    report,
    summary: {
      ...summary,
      unmatched: summary.unmatchedUser + summary.unmatchedExchange,
      total: report.length,
    },
  };
}

module.exports = {
  CATEGORY,
  reconcile,
};
