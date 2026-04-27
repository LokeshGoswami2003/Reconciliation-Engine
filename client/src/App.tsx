import { startTransition, useEffect, useMemo, useState, type FormEvent } from 'react';
import { createReconciliationRun, fetchRunReport } from './api';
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

function App() {
  const [timestampToleranceSeconds, setTimestampToleranceSeconds] = useState(300);
  const [quantityTolerancePct, setQuantityTolerancePct] = useState(0.01);
  const [statusMessage, setStatusMessage] = useState('Ready to reconcile bundled user and exchange CSV files.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showColdStartNotice, setShowColdStartNotice] = useState(false);
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [runReport, setRunReport] = useState<RunReport | null>(null);
  const [csvHref, setCsvHref] = useState<string | null>(null);

  useEffect(() => {
    if (!isSubmitting) {
      setShowColdStartNotice(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setShowColdStartNotice(true);
      setStatusMessage('Waking the backend server on Render. The first request can take a little longer.');
    }, 2500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isSubmitting]);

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
    setStatusMessage('Running reconciliation...');

    try {
      const run = await createReconciliationRun({
        timestampToleranceSeconds,
        quantityTolerancePct,
      });

      const report = await fetchRunReport(run.links.report);

      startTransition(() => {
        setRunReport(report);
        setCsvHref(run.links.reportCsv);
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
      <section className="hero-band">
        <div className="hero-copy">
          <p className="eyebrow">Crypto operations</p>
          <h1>Transaction Reconciliation Engine</h1>
          <p className="lead">
            Compare messy user and exchange exports, surface data quality issues, and inspect the matched,
            conflicting, and unmatched records from one run.
          </p>
        </div>
        <ConfigForm
          timestampToleranceSeconds={timestampToleranceSeconds}
          quantityTolerancePct={quantityTolerancePct}
          isSubmitting={isSubmitting}
          onTimestampChange={setTimestampToleranceSeconds}
          onQuantityChange={setQuantityTolerancePct}
          onSubmit={handleSubmit}
        />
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
            <h2>{showColdStartNotice ? 'Backend is warming up' : 'Preparing reconciliation run'}</h2>
            <p>
              {showColdStartNotice
                ? 'Render is starting the server for this request. Hold tight while the API boots and begins processing the CSV files.'
                : 'Submitting the reconciliation request and waiting for the report to come back.'}
            </p>
          </div>
        </section>
      ) : null}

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
