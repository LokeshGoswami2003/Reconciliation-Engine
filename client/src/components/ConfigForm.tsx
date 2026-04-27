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
    <form className="controls" onSubmit={onSubmit}>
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
      </label>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Running...' : 'Run reconciliation'}
      </button>
    </form>
  );
}
