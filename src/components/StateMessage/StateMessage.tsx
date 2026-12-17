import type { ReactNode } from 'react';
import styles from './StateMessage.module.css';

type StateMessageProps = {
  title: string;
  description: ReactNode;
  actionLabel: string;
  onAction: () => void;
  tone?: 'neutral' | 'error';
};

export function StateMessage({ title, description, actionLabel, onAction, tone = 'neutral' }: StateMessageProps) {
  return (
    <div
      className={`${styles.message} ${tone === 'error' ? styles.error : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.description}>{description}</p>
      <button type="button" className={tone === 'error' ? 'button-primary' : 'button-secondary'} onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  );
}
