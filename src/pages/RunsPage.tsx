import { useCallback, useEffect, useMemo, useRef } from 'react';
import { fetchRuns } from '../api/runsApi';
import { RunDetailsDrawer } from '../components/RunDetailsDrawer/RunDetailsDrawer';
import { RunsList } from '../components/RunsList/RunsList';
import { RunsListSkeleton } from '../components/RunsListSkeleton/RunsListSkeleton';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { SortSelect } from '../components/SortSelect/SortSelect';
import { StateMessage } from '../components/StateMessage/StateMessage';
import { StatusFilter } from '../components/StatusFilter/StatusFilter';
import { useRuns, type LoadRuns } from '../hooks/useRuns';
import { DEFAULT_QUERY, useRunsQueryParams } from '../hooks/useRunsQueryParams';
import type { Run, StatusFilterValue } from '../types/run';
import { countByStatus, filterRuns, matchesSearch, sortRuns } from '../utils/filterRuns';
import { STATUS_LABELS } from '../utils/runStatus';
import styles from './RunsPage.module.css';

type RunsPageProps = {
  loadRuns?: LoadRuns;
};

const EMPTY_RUNS: Run[] = [];

export function RunsPage({ loadRuns = fetchRuns }: RunsPageProps) {
  const { state, retry } = useRuns(loadRuns);
  const { query, updateQuery } = useRunsQueryParams();
  const lastOpenedRunId = useRef<string | null>(null);

  const allRuns = state.status === 'success' ? state.runs : EMPTY_RUNS;

  const statusCounts = useMemo(
    () => countByStatus(allRuns.filter((run) => matchesSearch(run, query.search))),
    [allRuns, query.search],
  );
  const visibleRuns = useMemo(
    () => sortRuns(filterRuns(allRuns, query.status, query.search), query.sort),
    [allRuns, query.status, query.search, query.sort],
  );
  const selectedRun = allRuns.find((run) => run.id === query.runId) ?? null;

  const openRun = (runId: string) => {
    lastOpenedRunId.current = runId;
    updateQuery({ runId });
  };

  const closeRun = useCallback(() => updateQuery({ runId: null }), [updateQuery]);

  const resetFilters = () =>
    updateQuery({ status: DEFAULT_QUERY.status, search: DEFAULT_QUERY.search });

  useEffect(() => {
    if (query.runId !== null || lastOpenedRunId.current === null) return;
    const row = document.querySelector<HTMLElement>(`[data-run-id="${lastOpenedRunId.current}"]`);
    row?.focus();
    lastOpenedRunId.current = null;
  }, [query.runId]);

  useEffect(() => {
    if (state.status === 'success' && query.runId !== null && selectedRun === null) {
      updateQuery({ runId: null });
    }
  }, [state.status, query.runId, selectedRun, updateQuery]);

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1 className={styles.title}>Runs</h1>
          <p className={styles.subtitle}>
            Every agent run in isolated devboxes: logs, status and result.
          </p>
        </div>
      </div>

      <div className={styles.toolbar}>
        <SearchInput value={query.search} onChange={(search) => updateQuery({ search })} />
        <SortSelect value={query.sort} onChange={(sort) => updateQuery({ sort })} />
      </div>
      <StatusFilter
        value={query.status}
        counts={state.status === 'success' ? statusCounts : undefined}
        onChange={(status) => updateQuery({ status })}
      />

      {state.status === 'loading' && <RunsListSkeleton />}

      {state.status === 'error' && (
        <StateMessage
          tone="error"
          title="Couldn't load runs"
          description={state.message}
          actionLabel="Retry"
          onAction={retry}
        />
      )}

      {state.status === 'success' && visibleRuns.length === 0 && (
        <StateMessage
          title="No runs found"
          description={describeEmptyResult(query.search, query.status)}
          actionLabel="Reset search and filters"
          onAction={resetFilters}
        />
      )}

      {state.status === 'success' && visibleRuns.length > 0 && (
        <>
          <p className={styles.summary} aria-live="polite">
            Showing {visibleRuns.length} of {allRuns.length} runs
          </p>
          <RunsList runs={visibleRuns} selectedRunId={query.runId} onSelectRun={openRun} />
        </>
      )}

      {selectedRun && <RunDetailsDrawer run={selectedRun} onClose={closeRun} />}
    </div>
  );
}

function describeEmptyResult(search: string, status: StatusFilterValue): string {
  const parts: string[] = [];
  if (search.trim()) parts.push(`match “${search.trim()}”`);
  if (status !== 'all') parts.push(`have the status ${STATUS_LABELS[status]}`);
  return parts.length > 0
    ? `No runs ${parts.join(' and ')}. Try another query or reset the filters.`
    : 'There are no runs yet.';
}
