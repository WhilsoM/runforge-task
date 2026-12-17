import { afterEach, describe, expect, it, vi } from 'vitest';

async function importApiWithUrl(url: string) {
  window.history.replaceState(null, '', url);
  vi.resetModules();
  return import('./runsApi');
}

describe('fetchRuns mock service', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('resolves with runs of all four statuses after a delay', async () => {
    vi.useFakeTimers();
    const { fetchRuns } = await importApiWithUrl('/');
    const request = fetchRuns();
    await vi.runAllTimersAsync();
    const runs = await request;

    expect(runs.length).toBeGreaterThanOrEqual(6);
    expect(new Set(runs.map((run) => run.status))).toEqual(new Set(['queued', 'running', 'succeeded', 'failed']));
  });

  it('with ?mock=error fails once, and an aborted request does not use up the failure', async () => {
    vi.useFakeTimers();
    const { fetchRuns } = await importApiWithUrl('/?mock=error');

    const controller = new AbortController();
    const abortedRequest = fetchRuns(controller.signal);
    controller.abort();
    await expect(abortedRequest).rejects.toThrow();

    const failedRequest = fetchRuns();
    const failedAssertion = expect(failedRequest).rejects.toThrow('HTTP 503');
    await vi.runAllTimersAsync();
    await failedAssertion;

    const retriedRequest = fetchRuns();
    await vi.runAllTimersAsync();
    await expect(retriedRequest).resolves.toHaveLength(8);
  });
});
