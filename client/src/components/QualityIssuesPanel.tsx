import type { RunReport } from '../types';

interface QualityIssuesPanelProps {
  ingestion: RunReport['ingestion'] | null;
}

export function QualityIssuesPanel({ ingestion }: QualityIssuesPanelProps) {
  const issues = ingestion
    ? [...ingestion.user.qualityIssues, ...ingestion.exchange.qualityIssues]
    : [];

  return (
    <section className="panel panel-compact">
      <div className="panel-header panel-header-simple">
        <div>
          <p className="panel-kicker">Audit trail</p>
          <h2>Data quality issues</h2>
        </div>
      </div>

      {issues.length === 0 ? (
        <p className="panel-empty">
          {ingestion ? 'No data quality issues detected in this run.' : 'Run reconciliation to inspect flagged rows.'}
        </p>
      ) : (
        <ul className="issue-list">
          {issues.map((issue) => (
            <li key={`${issue.source}-${issue.rowNumber}-${issue.transactionId ?? 'missing'}`}>
              <strong>{issue.source}</strong> row {issue.rowNumber}: {issue.issues.join('; ')}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
