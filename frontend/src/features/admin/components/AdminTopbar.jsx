import { CalendarDays } from 'lucide-react';
import styles from './AdminTopbar.module.css';

export default function AdminTopbar({ title = 'DASHBOARD' }) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className={styles.topbar}>
      <div>
        <p className={styles.eyebrow}>Admin workspace</p>
        <h1 className={styles.title}>{title}</h1>
      </div>

      <span className={styles.dateChip}>
        <CalendarDays size={15} aria-hidden="true" />
        {today}
      </span>
    </header>
  );
}
