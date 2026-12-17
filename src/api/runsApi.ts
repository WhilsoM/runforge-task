import type { Run } from '../types/run';
import { mockRuns } from './mockRuns';

const RESPONSE_DELAY_MS = 900;

/**
 * Open the app with `?mock=error` to see the error state.
 * Only the first completed request fails, so the "Retry" button can recover.
 * An aborted request does not count, otherwise React StrictMode (which mounts
 * effects twice in development) would swallow the simulated error.
 */
let shouldFailNextRequest =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('mock') === 'error';

export function fetchRuns(signal?: AbortSignal): Promise<Run[]> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }

    const timerId = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      if (shouldFailNextRequest) {
        shouldFailNextRequest = false;
        reject(new Error('Runs service is unavailable (HTTP 503). Please try again.'));
        return;
      }
      resolve(structuredClone(mockRuns));
    }, RESPONSE_DELAY_MS);

    function handleAbort() {
      clearTimeout(timerId);
      reject(signal?.reason);
    }

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
