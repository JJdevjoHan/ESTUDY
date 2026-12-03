import { useCallback, useEffect, useState } from 'react';
import estudyLogo from '../../../assets/images/estudy-logo-white.svg';
import Sidebar from '../../../components/layout/Sidebar/Sidebar.jsx';
import * as authService from '../../auth/services/authService.js';
import { TEACHER_NAV } from '../data/teacherNav.js';
import TeacherTopbar from './TeacherTopbar.jsx';
import styles from './TeacherLayout.module.css';

export default function TeacherLayout({ activeKey = 'dashboard', title, children }) {
  const user = authService.getCurrentUser?.() ?? null;
  const fullName = user?.fullName || user?.name || 'Teacher';
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);

  // Escape closes the menu. The page behind it does not scroll while it is open.
  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <div className={styles.shell}>
      <Sidebar
        id="teacher-sidebar"
        collapsible
        isOpen={menuOpen}
        onClose={closeMenu}
        theme="teacher"
        side="right"
        logo={estudyLogo}
        items={TEACHER_NAV.main}
        bottomItems={TEACHER_NAV.bottom}
        activeKey={activeKey}
        user={{ fullName, roleLabel: 'Instructor' }}
        label="Teacher navigation"
      />
      <div className={styles.main}>
        <TeacherTopbar
          title={title}
          fullName={fullName}
          menuOpen={menuOpen}
          onMenuClick={toggleMenu}
        />
        {children}
      </div>
    </div>
  );
}