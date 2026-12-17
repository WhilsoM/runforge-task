import styles from './RunsListSkeleton.module.css';

const SKELETON_ROWS = 5;

export function RunsListSkeleton() {
  return (
    <div className={styles.panel} role="status" aria-live="polite">
      <span className="visually-hidden">Loading runs…</span>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className={styles.row} aria-hidden="true">
          <span className={`${styles.block} ${styles.wide}`} />
          <span className={`${styles.block} ${styles.wide}`} />
          <span className={`${styles.block} ${styles.pill}`} />
          <span className={styles.block} />
          <span className={`${styles.block} ${styles.short}`} />
        </div>
      ))}
    </div>
  );
}
