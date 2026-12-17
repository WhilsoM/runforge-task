import { useCallback, useEffect, useState } from 'react';
import type { Run } from '../types/run';

export type LoadRuns = (signal?: AbortSignal) => Promise<Run[]>;

type RunsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; runs: Run[] };

export function useRuns(loadRuns: LoadRuns) {
  const [state, setState] = useState<RunsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });

    loadRuns(controller.signal)
      .then((runs) => {
        if (!controller.signal.aborted) setState({ status: 'success', runs });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Unknown error';
        setState({ status: 'error', message });
      });

    return () => controller.abort();
  }, [loadRuns, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  return { state, retry };
}
