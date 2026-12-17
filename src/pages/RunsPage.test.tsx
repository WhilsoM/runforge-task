import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockRuns } from '../api/mockRuns';
import { RunsPage } from './RunsPage';

const loadMockRuns = () => Promise.resolve(structuredClone(mockRuns));

async function renderLoadedPage() {
  const user = userEvent.setup();
  render(<RunsPage loadRuns={loadMockRuns} />);
  const list = await screen.findByRole('list', { name: 'Runs' });
  return { user, list };
}

function visibleRunNames() {
  const list = screen.getByRole('list', { name: 'Runs' });
  return within(list)
    .getAllByRole('listitem')
    .map((item) => item.querySelector('[data-run-id]')?.getAttribute('data-run-id'));
}

describe('RunsPage', () => {
  it('shows a loading state and then all runs', async () => {
    render(<RunsPage loadRuns={loadMockRuns} />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading runs');

    const list = await screen.findByRole('list', { name: 'Runs' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(mockRuns.length);
  });

  it('filters runs by status and marks the active filter', async () => {
    const { user } = await renderLoadedPage();
    const failedFilter = screen.getByRole('button', { name: /^Failed/ });

    await user.click(failedFilter);

    expect(failedFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /^All/ })).toHaveAttribute('aria-pressed', 'false');
    const expectedIds = mockRuns.filter((run) => run.status === 'failed').map((run) => run.id);
    expect(visibleRunNames().sort()).toEqual(expectedIds.sort());
    expect(window.location.search).toContain('status=failed');
  });

  it('searches by run name or repository together with the status filter', async () => {
    const { user } = await renderLoadedPage();
    const search = screen.getByRole('searchbox', { name: 'Search runs' });

    await user.type(search, 'WEB-PLATFORM');
    expect(visibleRunNames()).toHaveLength(mockRuns.filter((run) => run.repository === 'web-platform').length);

    await user.click(screen.getByRole('button', { name: /^Running/ }));
    expect(screen.getAllByText('Auth refactor')).toHaveLength(1);
    expect(visibleRunNames()).toEqual(['run_8f21c4']);

    await user.clear(search);
    await user.type(search, 'checkout');
    expect(screen.getByText('No runs found')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset search and filters' }));
    expect(search).toHaveValue('');
    expect(visibleRunNames()).toHaveLength(mockRuns.length);
  });

  it('opens run details with logs and result, then goes back to the list', async () => {
    const { user } = await renderLoadedPage();

    await user.click(screen.getByRole('button', { name: /Fix checkout tests/ }));

    const dialog = screen.getByRole('dialog', { name: 'Fix checkout tests' });
    expect(within(dialog).getByText('fix/checkout-flaky-tests')).toBeInTheDocument();
    expect(within(dialog).getByText('6m 55s')).toBeInTheDocument();
    expect(within(dialog).getByText(/Opened PR #214/)).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Run logs')).toHaveTextContent('All 86 tests passed');

    await user.click(within(dialog).getByRole('button', { name: 'Back to runs' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Fix checkout tests/ })).toHaveFocus();
  });

  it('handles a run without duration and result, and closes details on Escape', async () => {
    const { user } = await renderLoadedPage();

    await user.click(screen.getByRole('button', { name: /Update dependencies/ }));
    const dialog = screen.getByRole('dialog', { name: 'Update dependencies' });
    expect(within(dialog).getByText('Not available yet')).toBeInTheDocument();
    expect(within(dialog).getByText('The result will appear when the run finishes.')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows an error with a retry button that loads the runs again', async () => {
    const loadRuns = vi
      .fn<() => Promise<typeof mockRuns>>()
      .mockRejectedValueOnce(new Error('Runs service is unavailable (HTTP 503).'))
      .mockImplementation(loadMockRuns);
    const user = userEvent.setup();
    render(<RunsPage loadRuns={loadRuns} />);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("Couldn't load runs");
    await user.click(within(alert).getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('list', { name: 'Runs' })).toBeInTheDocument();
    expect(loadRuns).toHaveBeenCalledTimes(2);
  });

  it('restores the filter, search and opened run from the URL', async () => {
    window.history.replaceState(null, '', '/?status=succeeded&q=pay&run=run_7d10aa');
    await renderLoadedPage();

    expect(screen.getByRole('searchbox', { name: 'Search runs' })).toHaveValue('pay');
    expect(screen.getByRole('button', { name: /^Succeeded/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('dialog', { name: 'Fix checkout tests' })).toBeInTheDocument();
  });
});
