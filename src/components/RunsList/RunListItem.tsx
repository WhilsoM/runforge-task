import type { Run, RunStatus } from '../../types/run';
import { formatDate, formatDuration } from '../../utils/format';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import styles from './RunsList.module.css';

type RunListItemProps = {
  run: Run;
  isSelected: boolean;
  onSelect: (runId: string) => void;
};

export function RunListItem({ run, isSelected, onSelect }: RunListItemProps) {
  const duration = formatDuration(run.durationSeconds);

  return (
    <button
      type="button"
      className={`${styles.row} ${isSelected ? styles.rowSelected : ''}`}
      onClick={() => onSelect(run.id)}
      aria-haspopup="dialog"
      data-run-id={run.id}
    >
      <span className={styles.nameCell}>
        <span className={styles.name}>{run.name}</span>
        <span className={styles.runId}>{run.id}</span>
      </span>

      <span className={styles.repoCell}>
        <span className={styles.repository}>{run.repository}</span>
        <span className={styles.branch}>{run.branch}</span>
      </span>

      <span className={styles.statusCell}>
        <StatusBadge status={run.status} />
      </span>

      <span className={styles.metaCell}>
        <span className={styles.metaLabel}>Created</span>
        <time dateTime={run.createdAt}>{formatDate(run.createdAt)}</time>
      </span>

      <span className={styles.metaCell}>
        <span className={styles.metaLabel}>Duration</span>
        {duration ?? <span className={styles.muted}>{describeMissingDuration(run.status)}</span>}
      </span>
    </button>
  );
}

function describeMissingDuration(status: RunStatus): string {
  if (status === 'queued') return 'Not started';
  if (status === 'running') return 'In progress';
  return 'Unknown';
}
