import type { Run } from '../../types/run';
import { RunListItem } from './RunListItem';
import styles from './RunsList.module.css';

type RunsListProps = {
  runs: Run[];
  selectedRunId: string | null;
  onSelectRun: (runId: string) => void;
};

export function RunsList({ runs, selectedRunId, onSelectRun }: RunsListProps) {
  return (
    <div className={styles.panel}>
      <div className={styles.header} aria-hidden="true">
        <span>Run</span>
        <span>Repository</span>
        <span>Status</span>
        <span>Created</span>
        <span>Duration</span>
      </div>
      <ul className={styles.list} aria-label="Runs">
        {runs.map((run) => (
          <li key={run.id}>
            <RunListItem run={run} isSelected={run.id === selectedRunId} onSelect={onSelectRun} />
          </li>
        ))}
      </ul>
    </div>
  );
}
