import type { ReconcileResponse, RunReport } from './types';

export interface ReconcilePayload {
  timestampToleranceSeconds: number;
  quantityTolerancePct: number;
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function createReconciliationRun(payload: ReconcilePayload): Promise<ReconcileResponse> {
  const response = await fetch('/reconcile', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return readJson<ReconcileResponse>(response);
}

export async function fetchRunReport(reportPath: string): Promise<RunReport> {
  const response = await fetch(reportPath);
  return readJson<RunReport>(response);
}
