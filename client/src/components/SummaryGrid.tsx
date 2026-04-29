import type { Summary } from '../types';

interface SummaryGridProps {
  summary: Summary;
}

const cards = [
  { key: 'total', label: 'Report rows' },
  { key: 'matched', label: 'Matched' },
  { key: 'conflicting', label: 'Conflicting' },
  { key: 'unmatchedUser', label: 'User only' },
  { key: 'unmatchedExchange', label: 'Exchange only' },
] as const;

export function SummaryGrid({ summary }: SummaryGridProps) {
  return (
    <section className="summary-grid" aria-label="Run summary">
      {cards.map((card) => (
        <article key={card.key} className="summary-card">
          <span>{card.label}</span>
          <strong>{summary[card.key]}</strong>
        </article>
      ))}
    </section>
  );
}
