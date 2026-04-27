const DEFAULT_TIMESTAMP_TOLERANCE_SECONDS = 300;
const DEFAULT_QUANTITY_TOLERANCE_PCT = 0.01;

function readNumber(value, fallback) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function resolveConfig(overrides = {}) {
  return {
    timestampToleranceSeconds: readNumber(
      overrides.timestampToleranceSeconds ?? overrides.TIMESTAMP_TOLERANCE_SECONDS ?? process.env.TIMESTAMP_TOLERANCE_SECONDS,
      DEFAULT_TIMESTAMP_TOLERANCE_SECONDS
    ),
    quantityTolerancePct: readNumber(
      overrides.quantityTolerancePct ?? overrides.QUANTITY_TOLERANCE_PCT ?? process.env.QUANTITY_TOLERANCE_PCT,
      DEFAULT_QUANTITY_TOLERANCE_PCT
    ),
  };
}

module.exports = {
  DEFAULT_TIMESTAMP_TOLERANCE_SECONDS,
  DEFAULT_QUANTITY_TOLERANCE_PCT,
  resolveConfig,
};
