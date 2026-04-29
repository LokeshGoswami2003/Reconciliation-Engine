import type { ReconcileResponse, RunReport } from './types';

export interface ReconcilePayload {
  timestampToleranceSeconds: number;
  quantityTolerancePct: number;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function toUrl(path: string) {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  if (!path.startsWith('/')) {
    return `${API_BASE_URL}/${path}`;
  }

  return `${API_BASE_URL}${path}`;
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function createReconciliationRun(payload: ReconcilePayload): Promise<ReconcileResponse> {
  const response = await fetch(toUrl('/reconcile'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return readJson<ReconcileResponse>(response);
}

export async function fetchRunReport(reportPath: string): Promise<RunReport> {
  const response = await fetch(toUrl(reportPath));
  return readJson<RunReport>(response);
}

export function getDownloadUrl(reportPath: string) {
  return toUrl(reportPath);
}
