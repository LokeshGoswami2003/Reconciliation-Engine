import type { ReportCategory, ReportRow } from '../types';

export type ReportFilter = 'all' | 'Matched' | 'Conflicting' | 'Unmatched';

interface ReportTableProps {
  filter: ReportFilter;
  rows: ReportRow[];
  csvHref: string | null;
  onFilterChange: (value: ReportFilter) => void;
}

const FILTERS: Array<{ value: ReportFilter; label: string }> = [
  { value: 'all', label: 'All rows' },
  { value: 'Matched', label: 'Matched' },
  { value: 'Conflicting', label: 'Conflicting' },
  { value: 'Unmatched', label: 'Unmatched' },
];

function badgeClass(category: ReportCategory) {
  if (category === 'Conflicting') {
    return 'badge badge-conflict';
  }

  if (category.startsWith('Unmatched')) {
    return 'badge badge-unmatched';
  }

  return 'badge badge-matched';
}

function displayMetric(value?: number, suffix = '') {
  return Number.isFinite(value) ? `${value?.toFixed(2)}${suffix}` : '-';
}

export function ReportTable({ filter, rows, csvHref, onFilterChange }: ReportTableProps) {
  return (
    <section className="panel">
      <div className="panel-header report-header">
        <div>
          <p className="panel-kicker">Report</p>
          <h2>Row-by-row reconciliation outcome</h2>
        </div>

        <div className="actions">
          <div className="segmented-control" role="tablist" aria-label="Report filter">
            {FILTERS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={filter === option.value ? 'segmented-button is-active' : 'segmented-button'}
                onClick={() => onFilterChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <a className="download-link" href={csvHref ?? '#'} aria-disabled={csvHref ? 'false' : 'true'}>
            Download CSV
          </a>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Status</th>
              <th>User row</th>
              <th>Exchange row</th>
              <th>Asset / type</th>
              <th>Deltas</th>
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
              rows.map((row, index) => {
                const asset = row.user?.asset || row.exchange?.asset || '-';
                const type = row.user?.type || row.exchange?.type || '-';

                return (
                  <tr
                    key={`${row.userTransactionId ?? 'none'}-${row.exchangeTransactionId ?? 'none'}-${index}`}
                  >
                    <td>
                      <span className={badgeClass(row.category)}>{row.category}</span>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <strong>{row.userTransactionId ?? '-'}</strong>
                        <span>line {row.userRowNumber ?? '-'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <strong>{row.exchangeTransactionId ?? '-'}</strong>
                        <span>line {row.exchangeRowNumber ?? '-'}</span>
                      </div>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <strong>{asset}</strong>
                        <span>{type}</span>
                      </div>
                    </td>
                    <td>
                      <div className="cell-stack">
                        <span>{displayMetric(row.metrics.timestampDiffSeconds, 's')} time diff</span>
                        <span>{displayMetric(row.metrics.quantityDiffPct, '%')} qty diff</span>
                      </div>
                    </td>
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
