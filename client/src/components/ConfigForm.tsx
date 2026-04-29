import type { FormEvent } from 'react';

interface ConfigFormProps {
  timestampToleranceSeconds: number;
  quantityTolerancePct: number;
  isSubmitting: boolean;
  onTimestampChange: (value: number) => void;
  onQuantityChange: (value: number) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function ConfigForm({
  timestampToleranceSeconds,
  quantityTolerancePct,
  isSubmitting,
  onTimestampChange,
  onQuantityChange,
  onSubmit,
}: ConfigFormProps) {
  return (
    <form className="panel controls" onSubmit={onSubmit}>
      <div className="panel-header panel-header-simple">
        <div>
          <p className="panel-kicker">Run config</p>
          <h2>Trigger `/reconcile`</h2>
        </div>
      </div>

      <p className="panel-copy">
        These values go straight to the backend and control how strict the matching engine is for this run.
      </p>

      <label>
        <span className="field-label">Timestamp tolerance</span>
        <span className="input-row">
          <input
            type="number"
            min="0"
            step="1"
            value={timestampToleranceSeconds}
            onChange={(event) => onTimestampChange(Number(event.target.value))}
          />
          <small>sec</small>
        </span>
        <span className="field-hint">Default is 300 seconds.</span>
      </label>

      <label>
        <span className="field-label">Quantity tolerance</span>
        <span className="input-row">
          <input
            type="number"
            min="0"
            step="0.0001"
            value={quantityTolerancePct}
            onChange={(event) => onQuantityChange(Number(event.target.value))}
          />
          <small>%</small>
        </span>
        <span className="field-hint">Default is 0.01 percent.</span>
      </label>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Running...' : 'Run reconciliation'}
      </button>
    </form>
  );
}
