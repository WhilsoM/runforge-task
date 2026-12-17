import type { RunStatus } from '../../types/run';
import { STATUS_DESCRIPTIONS, STATUS_LABELS } from '../../utils/runStatus';
import styles from './StatusBadge.module.css';

type StatusBadgeProps = {
  status: RunStatus;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[status]}`} title={STATUS_DESCRIPTIONS[status]}>
      <StatusIcon status={status} />
      {STATUS_LABELS[status]}
    </span>
  );
}

function StatusIcon({ status }: StatusBadgeProps) {
  const commonProps = {
    className: styles.icon,
    viewBox: '0 0 16 16',
    'aria-hidden': true,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (status) {
    case 'queued':
      return (
        <svg {...commonProps}>
          <circle cx="8" cy="8" r="6" />
          <path d="M8 5v3l2 1.5" />
        </svg>
      );
    case 'running':
      return (
        <svg {...commonProps} className={`${styles.icon} ${styles.spin}`}>
          <path d="M14 8a6 6 0 1 1-6-6" />
        </svg>
      );
    case 'succeeded':
      return (
        <svg {...commonProps}>
          <path d="M3 8.5 6.5 12 13 4.5" />
        </svg>
      );
    case 'failed':
      return (
        <svg {...commonProps}>
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      );
  }
}
