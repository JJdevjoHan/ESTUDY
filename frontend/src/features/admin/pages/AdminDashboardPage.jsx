import { ClipboardCheck, GraduationCap, Percent, Presentation } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import * as authService from '../../auth/services/authService.js';
import AdminLayout from '../components/AdminLayout.jsx';
import AdminStatCard from '../components/AdminStatCard.jsx';
import RecentAttempts from '../components/RecentAttempts.jsx';
import SubjectPerformance from '../components/SubjectPerformance.jsx';
import { ADMIN_ROUTES } from '../routes/adminPaths.js';
import { getAdminDashboard } from '../services/adminService.js';
import { formatScore } from '../utils/format.js';
import styles from './AdminDashboardPage.module.css';

export default function AdminDashboardPage() {
  const user = authService.getCurrentUser?.() ?? null;
  const firstName = (user?.fullName || user?.name || 'Admin').split(' ')[0];

  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getAdminDashboard({ signal: controller.signal })
      .then(setDashboard)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      });
    return () => controller.abort();
  }, []);

  const totals = dashboard?.totals;
  const stats = totals
    ? [
        { label: 'Students', value: totals.students, detail: 'Registered learners', icon: GraduationCap, tone: 'dark' },
        { label: 'Teachers', value: totals.teachers, detail: 'Registered instructors', icon: Presentation, tone: 'mid' },
        {
          label: 'Assessment attempts',
          value: totals.attempts,
          detail: `${totals.questions} questions · ${totals.materials} study materials`,
          icon: ClipboardCheck,
          tone: 'light',
        },
        {
          label: 'Average score',
          value: `${formatScore(totals.averageScore)}%`,
          detail: 'Across all attempts',
          icon: Percent,
          tone: 'dark',
        },
      ]
    : [];

  return (
    <AdminLayout activeKey="dashboard" title="DASHBOARD">
      <div className={styles.dashboard}>
        <header className={styles.welcome}>
          <p className={styles.eyebrow}>Admin dashboard</p>
          <h2>Welcome, {firstName}</h2>
          <p className={styles.welcomeText}>
            See how EStudy is being used and who is on the platform.{' '}
            <Link to={ADMIN_ROUTES.USERS} className={styles.inlineLink}>View all users</Link>
          </p>
        </header>

        {error ? (
          <p className={styles.error} role="alert">{error}</p>
        ) : !dashboard ? (
          <p className={styles.loading} role="status">Loading the admin dashboard…</p>
        ) : (
          <>
            <section className={styles.statsGrid} aria-label="Platform summary">
              {stats.map((stat) => (
                <AdminStatCard key={stat.label} {...stat} />
              ))}
            </section>

            <div className={styles.contentGrid}>
              <RecentAttempts attempts={dashboard.recentAttempts} />
              <SubjectPerformance subjects={dashboard.subjectPerformance} />
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
