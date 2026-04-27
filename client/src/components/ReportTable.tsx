import type { ReportCategory, ReportRow } from '../types';

export type ReportFilter = 'all' | 'Matched' | 'Conflicting' | 'Unmatched';

interface ReportTableProps {
  filter: ReportFilter;
  rows: ReportRow[];
  csvHref: string | null;
  onFilterChange: (value: ReportFilter) => void;
}

function badgeClass(category: ReportCategory) {
  if (category === 'Conflicting') {
    return 'badge badge-conflict';
  }

  if (category.startsWith('Unmatched')) {
    return 'badge badge-unmatched';
  }

  return 'badge badge-matched';
}

function shortCategory(category: ReportCategory) {
  return category
    .replace(' (User only)', '')
    .replace(' (Exchange only)', '');
}

export function ReportTable({ filter, rows, csvHref, onFilterChange }: ReportTableProps) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-kicker">Result set</p>
          <h2>Reconciliation report</h2>
        </div>

        <div className="actions">
          <select value={filter} onChange={(event) => onFilterChange(event.target.value as ReportFilter)}>
            <option value="all">All categories</option>
            <option value="Matched">Matched</option>
            <option value="Conflicting">Conflicting</option>
            <option value="Unmatched">Unmatched</option>
          </select>
          <a
            className="download-link"
            href={csvHref ?? '#'}
            aria-disabled={csvHref ? 'false' : 'true'}
          >
            CSV report
          </a>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>User ID</th>
              <th>Exchange ID</th>
              <th>Asset</th>
              <th>Type</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty">
                  No rows for this filter yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const asset = row.user?.asset || row.exchange?.asset || '-';
                const type = row.user?.type || row.exchange?.type || '-';

                return (
                  <tr key={`${row.userTransactionId ?? 'none'}-${row.exchangeTransactionId ?? 'none'}-${row.reason}`}>
                    <td>
                      <span className={badgeClass(row.category)}>{shortCategory(row.category)}</span>
                    </td>
                    <td>{row.userTransactionId ?? '-'}</td>
                    <td>{row.exchangeTransactionId ?? '-'}</td>
                    <td>{asset}</td>
                    <td>{type}</td>
                    <td>{row.reason}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
