import { describe, expect, it } from 'vitest';
import type { Run } from '../types/run';
import { countByStatus, filterRuns, sortRuns } from './filterRuns';
import { formatDate, formatDuration } from './format';

const baseRun: Run = {
  id: 'run',
  name: 'Run',
  repository: 'repo',
  branch: 'main',
  status: 'queued',
  createdAt: '2026-12-16T10:00:00Z',
  logs: [],
};

const runs: Run[] = [
  { ...baseRun, id: 'a', name: 'Auth refactor', repository: 'web-platform', status: 'running', createdAt: '2026-12-16T09:00:00Z' },
  { ...baseRun, id: 'b', name: 'Fix tests', repository: 'payments', status: 'succeeded', durationSeconds: 60, createdAt: '2026-12-15T09:00:00Z' },
  { ...baseRun, id: 'c', name: 'Deps', repository: 'api', status: 'failed', durationSeconds: 600, createdAt: '2026-12-14T09:00:00Z' },
];

describe('formatDuration', () => {
  it.each([
    [undefined, null],
    [-5, null],
    [0, '0s'],
    [45, '45s'],
    [412, '6m 52s'],
    [3725, '1h 2m'],
  ])('formats %s seconds as %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});

describe('formatDate', () => {
  it('returns a readable fallback for an invalid date', () => {
    expect(formatDate('not a date')).toBe('Unknown date');
  });

  it('includes the year and month', () => {
    expect(formatDate('2026-12-16T09:42:00Z')).toMatch(/Dec 2026/);
  });
});

describe('filterRuns', () => {
  it('matches name and repository case-insensitively and ignores spaces around the query', () => {
    expect(filterRuns(runs, 'all', '  AUTH ').map((run) => run.id)).toEqual(['a']);
    expect(filterRuns(runs, 'all', 'payments').map((run) => run.id)).toEqual(['b']);
  });

  it('combines status and search', () => {
    expect(filterRuns(runs, 'failed', 'fix')).toEqual([]);
    expect(filterRuns(runs, 'succeeded', 'fix').map((run) => run.id)).toEqual(['b']);
  });

  it('counts runs by status', () => {
    expect(countByStatus(runs)).toEqual({ all: 3, queued: 0, running: 1, succeeded: 1, failed: 1 });
  });
});

describe('sortRuns', () => {
  it('sorts by date', () => {
    expect(sortRuns(runs, 'newest').map((run) => run.id)).toEqual(['a', 'b', 'c']);
    expect(sortRuns(runs, 'oldest').map((run) => run.id)).toEqual(['c', 'b', 'a']);
  });

  it('sorts by duration and keeps runs without duration last', () => {
    expect(sortRuns(runs, 'longest').map((run) => run.id)).toEqual(['c', 'b', 'a']);
    expect(sortRuns(runs, 'shortest').map((run) => run.id)).toEqual(['b', 'c', 'a']);
  });

  it('does not mutate the input array', () => {
    const copy = [...runs];
    sortRuns(runs, 'oldest');
    expect(runs).toEqual(copy);
  });
});
