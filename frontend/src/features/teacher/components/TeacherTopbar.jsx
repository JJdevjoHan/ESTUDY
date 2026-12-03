import { CalendarDays, Menu, X } from 'lucide-react';
import styles from './TeacherTopbar.module.css';

export default function TeacherTopbar({ title, menuOpen = false, onMenuClick }) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <header className={styles.topbar}>
      <div>
        <p className={styles.eyebrow}>Teacher workspace</p>
        {title && <h1 className={styles.title}>{title}</h1>}
      </div>

      <div className={styles.right}>
        <span className={styles.dateChip}>
          <CalendarDays size={15} aria-hidden="true" />
          {today}
        </span>

        {onMenuClick && (
          <button
            type="button"
            className={styles.menuBtn}
            onClick={onMenuClick}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="teacher-sidebar"
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        )}
      </div>
    </header>
  );
}