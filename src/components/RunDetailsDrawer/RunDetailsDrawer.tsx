import { useEffect, useRef } from 'react';
import type { Run } from '../../types/run';
import { formatDate, formatDuration } from '../../utils/format';
import { STATUS_DESCRIPTIONS } from '../../utils/runStatus';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import styles from './RunDetailsDrawer.module.css';

type RunDetailsDrawerProps = {
  run: Run;
  onClose: () => void;
};

export function RunDetailsDrawer({ run, onClose }: RunDetailsDrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const duration = formatDuration(run.durationSeconds);
  const titleId = `run-details-title-${run.id}`;

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && drawerRef.current) {
        keepFocusInside(drawerRef.current, event);
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className={styles.root}>
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <section ref={drawerRef} className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={styles.header}>
          <button ref={closeButtonRef} type="button" className={styles.backButton} onClick={onClose}>
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M10 3 5 8l5 5" />
            </svg>
            Back to runs
          </button>
          <span className={styles.escHint} aria-hidden="true">
            Esc
          </span>
        </header>

        <div className={styles.body}>
          <div className={styles.titleBlock}>
            <StatusBadge status={run.status} />
            <h2 id={titleId} className={styles.title}>
              {run.name}
            </h2>
            <p className={styles.subtitle}>{STATUS_DESCRIPTIONS[run.status]}</p>
          </div>

          <dl className={styles.facts}>
            <div>
              <dt>Repository</dt>
              <dd>{run.repository}</dd>
            </div>
            <div>
              <dt>Branch</dt>
              <dd className={styles.mono}>{run.branch}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>
                <time dateTime={run.createdAt}>{formatDate(run.createdAt)}</time>
              </dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{duration ?? <span className={styles.muted}>Not available yet</span>}</dd>
            </div>
            <div className={styles.factWide}>
              <dt>Run ID</dt>
              <dd className={styles.mono}>{run.id}</dd>
            </div>
          </dl>

          <section aria-labelledby={`${titleId}-result`} className={styles.section}>
            <h3 id={`${titleId}-result`} className={styles.sectionTitle}>
              Result
            </h3>
            {run.result ? (
              <p className={`${styles.result} ${run.status === 'failed' ? styles.resultFailed : ''}`}>{run.result}</p>
            ) : (
              <p className={styles.muted}>
                {run.status === 'queued' || run.status === 'running'
                  ? 'The result will appear when the run finishes.'
                  : 'This run did not report a result.'}
              </p>
            )}
          </section>

          <section aria-labelledby={`${titleId}-logs`} className={styles.section}>
            <h3 id={`${titleId}-logs`} className={styles.sectionTitle}>
              Logs <span className={styles.muted}>({run.logs.length})</span>
            </h3>
            {run.logs.length > 0 ? (
              <pre className={styles.logs} tabIndex={0} aria-label="Run logs">
                {run.logs.join('\n')}
              </pre>
            ) : (
              <p className={styles.muted}>No logs yet.</p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}

const FOCUSABLE_SELECTOR = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function keepFocusInside(container: HTMLElement, event: KeyboardEvent) {
  const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  if (focusable.length === 0) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && (active === first || !container.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || !container.contains(active))) {
    event.preventDefault();
    first.focus();
  }
}
