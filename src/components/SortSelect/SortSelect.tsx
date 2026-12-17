import { SORT_OPTIONS, type SortOrder } from '../../utils/filterRuns';
import styles from './SortSelect.module.css';

type SortSelectProps = {
  value: SortOrder;
  onChange: (value: SortOrder) => void;
};

export function SortSelect({ value, onChange }: SortSelectProps) {
  return (
    <label className={styles.wrapper}>
      <span className={styles.label}>Sort</span>
      <select className={styles.select} value={value} onChange={(event) => onChange(event.target.value as SortOrder)}>
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
