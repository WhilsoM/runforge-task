import type { ReactNode } from 'react';
import styles from './AppLayout.module.css';

const WORKSPACE_SECTIONS = ['Runs'];
const ACTIVE_SECTION = 'Runs';

type AppLayoutProps = {
  children: ReactNode;
};

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <span className={styles.logo} aria-hidden="true">
            R
          </span>
          Runforge
        </div>

        <nav aria-label="Workspace" className={styles.nav}>
          <p className={styles.navTitle}>Workspace</p>
          <ul className={styles.navList}>
            {WORKSPACE_SECTIONS.map((section) =>
              section === ACTIVE_SECTION ? (
                <li key={section}>
                  <a
                    href="/"
                    className={`${styles.navItem} ${styles.navItemActive}`}
                    aria-current="page"
                  >
                    {section}
                  </a>
                </li>
              ) : (
                <li key={section}>
                  <span
                    className={styles.navItem}
                    aria-disabled="true"
                    title="Not part of this demo"
                  >
                    {section}
                  </span>
                </li>
              ),
            )}
          </ul>
        </nav>
      </aside>

      <div className={styles.content}>
        <header className={styles.topbar}>
          <p className={styles.breadcrumbs}>
            <span className={styles.breadcrumbMuted}>Project</span>
            <span aria-hidden="true">/</span>
            <span>web-platform</span>
          </p>
          <span className={styles.envBadge}>Mock data</span>
        </header>
        <main className={styles.main}>{children}</main>
      </div>
    </div>
  );
}
