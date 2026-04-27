const ASSET_ALIASES = {
  BITCOIN: 'BTC',
  XBT: 'BTC',
  ETHER: 'ETH',
  ETHEREUM: 'ETH',
  POLYGON: 'MATIC',
};

const USER_TYPE_EQUIVALENTS = {
  TRANSFER_OUT: ['TRANSFER_OUT', 'TRANSFER_IN'],
};

function normalizeAsset(asset) {
  const cleaned = String(asset || '').trim().toUpperCase();
  return ASSET_ALIASES[cleaned] || cleaned;
}

function normalizeType(type) {
  return String(type || '').trim().toUpperCase();
}

function typesAreEquivalent(userType, exchangeType) {
  const normalizedUserType = normalizeType(userType);
  const normalizedExchangeType = normalizeType(exchangeType);

  if (normalizedUserType === normalizedExchangeType) {
    return true;
  }

  return (USER_TYPE_EQUIVALENTS[normalizedUserType] || []).includes(normalizedExchangeType);
}

module.exports = {
  normalizeAsset,
  normalizeType,
  typesAreEquivalent,
};
