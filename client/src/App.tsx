import { startTransition, useMemo, useState, type FormEvent } from 'react';
import { createReconciliationRun, fetchRunReport, getDownloadUrl } from './api';
import { ConfigForm } from './components/ConfigForm';
import { QualityIssuesPanel } from './components/QualityIssuesPanel';
import { ReportTable, type ReportFilter } from './components/ReportTable';
import { SummaryGrid } from './components/SummaryGrid';
import type { RunReport, Summary } from './types';
import './App.css';

const EMPTY_SUMMARY: Summary = {
  matched: 0,
  conflicting: 0,
  unmatchedUser: 0,
  unmatchedExchange: 0,
  unmatched: 0,
  total: 0,
};

const ENGINE_STEPS = [
  'Ingest both CSV files and validate each row.',
  'Normalize asset aliases and transaction-type equivalents.',
  'Score candidate pairs and compare them with configured tolerances.',
  'Write a report with matched, conflicting, and unmatched outcomes.',
];

function App() {
  const [timestampToleranceSeconds, setTimestampToleranceSeconds] = useState(300);
  const [quantityTolerancePct, setQuantityTolerancePct] = useState(0.01);
  const [statusMessage, setStatusMessage] = useState('Ready to reconcile the bundled user and exchange CSV files.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [runReport, setRunReport] = useState<RunReport | null>(null);
  const [csvHref, setCsvHref] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    const rows = runReport?.report ?? [];

    if (filter === 'all') {
      return rows;
    }

    if (filter === 'Unmatched') {
      return rows.filter((row) => row.category.startsWith('Unmatched'));
    }

    return rows.filter((row) => row.category === filter);
  }, [filter, runReport]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setStatusMessage('Submitting config to the backend and starting reconciliation.');

    try {
      const run = await createReconciliationRun({
        timestampToleranceSeconds,
        quantityTolerancePct,
      });

      const report = await fetchRunReport(run.links.report);

      startTransition(() => {
        setRunReport(report);
        setCsvHref(getDownloadUrl(run.links.reportCsv));
        setFilter('all');
      });

      setStatusMessage(`Run ${run.runId} completed with ${report.summary.total} report rows.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error while running reconciliation.';
      setStatusMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="page-header">
        <div>
          <p className="eyebrow">Demo console</p>
          <h1>Transaction Reconciliation Engine</h1>
          <p className="lead">
            A minimal UI over the API so it is easy to explain what the backend is doing, what config it used,
            and how each row ended up in the final report.
          </p>
        </div>
      </section>

      <section className="workspace-grid">
        <ConfigForm
          timestampToleranceSeconds={timestampToleranceSeconds}
          quantityTolerancePct={quantityTolerancePct}
          isSubmitting={isSubmitting}
          onTimestampChange={setTimestampToleranceSeconds}
          onQuantityChange={setQuantityTolerancePct}
          onSubmit={handleSubmit}
        />

        <section className="panel">
          <div className="panel-header panel-header-simple">
            <div>
              <p className="panel-kicker">Backend flow</p>
              <h2>What one run does</h2>
            </div>
          </div>
          <ol className="step-list">
            {ENGINE_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      </section>

      <section className="status-line" aria-live="polite">
        {statusMessage}
      </section>

      {isSubmitting ? (
        <section className="loading-panel" aria-live="polite" aria-busy="true">
          <div className="loading-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="loading-copy">
            <h2>Running reconciliation</h2>
            <p>Ingesting both sources, evaluating candidate pairs, and generating the report.</p>
          </div>
        </section>
      ) : null}

      <section className="panel">
        <div className="panel-header panel-header-simple">
          <div>
            <p className="panel-kicker">Latest run</p>
            <h2>Backend response snapshot</h2>
          </div>
        </div>
        <div className="meta-grid">
          <article className="meta-card">
            <span>Run ID</span>
            <strong>{runReport?.runId ?? 'No run yet'}</strong>
          </article>
          <article className="meta-card">
            <span>Timestamp tolerance</span>
            <strong>{runReport?.config.timestampToleranceSeconds ?? timestampToleranceSeconds}s</strong>
          </article>
          <article className="meta-card">
            <span>Quantity tolerance</span>
            <strong>{runReport?.config.quantityTolerancePct ?? quantityTolerancePct}%</strong>
          </article>
          <article className="meta-card">
            <span>Created at</span>
            <strong>{runReport ? new Date(runReport.createdAt).toLocaleString() : 'Waiting for first run'}</strong>
          </article>
        </div>
      </section>

      <SummaryGrid summary={runReport?.summary ?? EMPTY_SUMMARY} />

      <ReportTable
        filter={filter}
        rows={filteredRows}
        csvHref={csvHref}
        onFilterChange={setFilter}
      />

      <QualityIssuesPanel ingestion={runReport?.ingestion ?? null} />
    </main>
  );
}

export default App;
