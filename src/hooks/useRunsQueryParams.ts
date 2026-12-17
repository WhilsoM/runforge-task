import { useCallback, useEffect, useState } from 'react';
import type { StatusFilterValue } from '../types/run';
import { SORT_OPTIONS, type SortOrder } from '../utils/filterRuns';
import { STATUS_FILTERS } from '../utils/runStatus';

export type RunsQuery = {
  status: StatusFilterValue;
  search: string;
  sort: SortOrder;
  runId: string | null;
};

export const DEFAULT_QUERY: RunsQuery = { status: 'all', search: '', sort: 'newest', runId: null };

function readQueryFromUrl(): RunsQuery {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status');
  const sort = params.get('sort');

  return {
    status: STATUS_FILTERS.some((filter) => filter.value === status) ? (status as StatusFilterValue) : DEFAULT_QUERY.status,
    search: params.get('q') ?? DEFAULT_QUERY.search,
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? (sort as SortOrder) : DEFAULT_QUERY.sort,
    runId: params.get('run'),
  };
}

function writeQueryToUrl(query: RunsQuery) {
  const params = new URLSearchParams(window.location.search);
  const setOrDelete = (key: string, value: string | null, defaultValue: string | null) => {
    if (value === null || value === defaultValue || value === '') params.delete(key);
    else params.set(key, value);
  };

  setOrDelete('status', query.status, DEFAULT_QUERY.status);
  setOrDelete('q', query.search, DEFAULT_QUERY.search);
  setOrDelete('sort', query.sort, DEFAULT_QUERY.sort);
  setOrDelete('run', query.runId, null);

  const search = params.toString();
  const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
}

/** Keeps the filter, search, sort order and opened run in the URL, so a link or a reload restores the view. */
export function useRunsQueryParams() {
  const [query, setQuery] = useState<RunsQuery>(readQueryFromUrl);

  useEffect(() => {
    writeQueryToUrl(query);
  }, [query]);

  const updateQuery = useCallback(
    (patch: Partial<RunsQuery>) => setQuery((current) => ({ ...current, ...patch })),
    [],
  );

  return { query, updateQuery };
}
