export type ReportCategory =
  | 'Matched'
  | 'Conflicting'
  | 'Unmatched (User only)'
  | 'Unmatched (Exchange only)';

export interface RawTransactionRow {
  transaction_id: string;
  timestamp: string;
  type: string;
  asset: string;
  quantity: string;
  price_usd: string;
  fee: string;
  note: string;
}

export interface QualityIssue {
  source: 'user' | 'exchange';
  rowNumber: number;
  transactionId: string | null;
  issues: string[];
  raw: RawTransactionRow;
}

export interface Summary {
  matched: number;
  conflicting: number;
  unmatchedUser: number;
  unmatchedExchange: number;
  unmatched: number;
  total: number;
}

export interface ReportMetrics {
  timestampDiffSeconds?: number;
  quantityDiffPct?: number;
}

export interface ReportRow {
  category: ReportCategory;
  reason: string;
  user: RawTransactionRow | null;
  exchange: RawTransactionRow | null;
  userRowNumber: number | null;
  exchangeRowNumber: number | null;
  userTransactionId: string | null;
  exchangeTransactionId: string | null;
  metrics: ReportMetrics;
}

export interface IngestionSummary {
  totalRows: number;
  validRows: number;
  qualityIssues: QualityIssue[];
}

export interface RunReport {
  runId: string;
  createdAt: string;
  config: {
    timestampToleranceSeconds: number;
    quantityTolerancePct: number;
  };
  ingestion: {
    user: IngestionSummary;
    exchange: IngestionSummary;
  };
  summary: Summary;
  report: ReportRow[];
}

export interface ReconcileResponse {
  runId: string;
  createdAt: string;
  config: RunReport['config'];
  summary: Summary;
  ingestion: RunReport['ingestion'];
  links: {
    report: string;
    reportCsv: string;
    summary: string;
    unmatched: string;
  };
}
