import type { RunStatus, StatusFilterValue } from '../types/run';

export const STATUS_LABELS: Record<RunStatus, string> = {
  queued: 'Queued',
  running: 'Running',
  succeeded: 'Succeeded',
  failed: 'Failed',
};

export const STATUS_DESCRIPTIONS: Record<RunStatus, string> = {
  queued: 'Waiting to start',
  running: 'In progress',
  succeeded: 'Finished successfully',
  failed: 'Finished with an error',
};

export const STATUS_FILTERS: { value: StatusFilterValue; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'queued', label: STATUS_LABELS.queued },
  { value: 'running', label: STATUS_LABELS.running },
  { value: 'succeeded', label: STATUS_LABELS.succeeded },
  { value: 'failed', label: STATUS_LABELS.failed },
];
