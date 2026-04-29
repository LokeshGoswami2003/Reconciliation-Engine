import type { RunReport } from '../types';

interface QualityIssuesPanelProps {
  ingestion: RunReport['ingestion'] | null;
}

export function QualityIssuesPanel({ ingestion }: QualityIssuesPanelProps) {
  const userIssues = ingestion?.user.qualityIssues ?? [];
  const exchangeIssues = ingestion?.exchange.qualityIssues ?? [];
  const issueCount = userIssues.length + exchangeIssues.length;

  return (
    <section className="panel panel-compact">
      <div className="panel-header panel-header-simple">
        <div>
          <p className="panel-kicker">Audit trail</p>
          <h2>Ingestion quality issues</h2>
        </div>
      </div>

      {issueCount === 0 ? (
        <p className="panel-empty">
          {ingestion ? 'No data quality issues detected in this run.' : 'Run reconciliation to inspect flagged rows.'}
        </p>
      ) : (
        <div className="quality-grid">
          <section>
            <h3>User CSV</h3>
            <ul className="issue-list">
              {userIssues.map((issue) => (
                <li key={`${issue.source}-${issue.rowNumber}-${issue.transactionId ?? 'missing'}`}>
                  row {issue.rowNumber}: {issue.issues.join('; ')}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3>Exchange CSV</h3>
            <ul className="issue-list">
              {exchangeIssues.map((issue) => (
                <li key={`${issue.source}-${issue.rowNumber}-${issue.transactionId ?? 'missing'}`}>
                  row {issue.rowNumber}: {issue.issues.join('; ')}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </section>
  );
}
