import type { StatusFilterValue } from '../../types/run';
import { STATUS_FILTERS } from '../../utils/runStatus';
import styles from './StatusFilter.module.css';

type StatusFilterProps = {
  value: StatusFilterValue;
  /** Hidden while runs are loading or failed to load. */
  counts?: Record<StatusFilterValue, number>;
  onChange: (value: StatusFilterValue) => void;
};

export function StatusFilter({ value, counts, onChange }: StatusFilterProps) {
  return (
    <div role="group" aria-label="Filter by status" className={styles.group}>
      {STATUS_FILTERS.map((filter) => {
        const isActive = filter.value === value;
        return (
          <button
            key={filter.value}
            type="button"
            aria-pressed={isActive}
            className={`${styles.option} ${isActive ? styles.active : ''}`}
            onClick={() => onChange(filter.value)}
          >
            {filter.label}
            {counts && (
              <span className={styles.count} aria-label={`${counts[filter.value]} runs`}>
                {counts[filter.value]}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
