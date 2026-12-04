const AssetStatus = {
  IN_STOCK: 'IN_STOCK',
  ISSUED: 'ISSUED',
  SCRAPPED: 'SCRAPPED'
};

const TransactionType = {
  PURCHASE: 'PURCHASE',
  ISSUE: 'ISSUE',
  RETURN: 'RETURN',
  SCRAP: 'SCRAP'
};

const ReturnReasons = [
  'upgrade',
  'repair',
  'resignation',
  'damage',
  'not required',
  'other'
];

module.exports = { AssetStatus, TransactionType, ReturnReasons };
