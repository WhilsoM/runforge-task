import type { Run, StatusFilterValue } from '../types/run';

export type SortOrder = 'newest' | 'oldest' | 'longest' | 'shortest';

export const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'longest', label: 'Longest duration' },
  { value: 'shortest', label: 'Shortest duration' },
];

export function matchesSearch(run: Run, searchQuery: string): boolean {
  const query = searchQuery.trim().toLowerCase();
  if (query === '') return true;
  return run.name.toLowerCase().includes(query) || run.repository.toLowerCase().includes(query);
}

export function filterRuns(runs: Run[], status: StatusFilterValue, searchQuery: string): Run[] {
  return runs.filter((run) => (status === 'all' || run.status === status) && matchesSearch(run, searchQuery));
}

export function countByStatus(runs: Run[]): Record<StatusFilterValue, number> {
  const counts: Record<StatusFilterValue, number> = { all: runs.length, queued: 0, running: 0, succeeded: 0, failed: 0 };
  for (const run of runs) {
    counts[run.status] += 1;
  }
  return counts;
}

/** Runs without a known duration always go to the end when sorting by duration. */
export function sortRuns(runs: Run[], order: SortOrder): Run[] {
  const byNewest = (a: Run, b: Run) => Date.parse(b.createdAt) - Date.parse(a.createdAt);

  return [...runs].sort((a, b) => {
    switch (order) {
      case 'newest':
        return byNewest(a, b);
      case 'oldest':
        return -byNewest(a, b);
      case 'longest':
      case 'shortest': {
        if (a.durationSeconds === undefined && b.durationSeconds === undefined) return byNewest(a, b);
        if (a.durationSeconds === undefined) return 1;
        if (b.durationSeconds === undefined) return -1;
        const difference = a.durationSeconds - b.durationSeconds;
        return order === 'shortest' ? difference : -difference;
      }
    }
  });
}
