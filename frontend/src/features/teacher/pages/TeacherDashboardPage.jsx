import { Link } from 'react-router-dom';
import { Users, BookOpen, AlertTriangle, FileSearch } from 'lucide-react';
import * as authService from '../../auth/services/authService.js';
import TeacherLayout from '../components/TeacherLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import EarlyWarningFlags from '../components/EarlyWarningFlags.jsx';
import RecheckRequests from '../components/RecheckRequests.jsx';
import PerformanceChart from '../components/PerformanceChart.jsx';
import RecentUpdates from '../components/RecentUpdates.jsx';
import { useRechecks } from '../store/recheckStore.js';
import { useClassData } from '../store/classStore.js';
import { TEACHER_ROUTES } from '../routes/teacherPaths.js';
import useTeacherData from '../hooks/useTeacherData.js';
import styles from './TeacherDashboardPage.module.css';
import { useMemo } from 'react';


function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export default function TeacherDashboardPage() {
  const user = authService.getCurrentUser?.() ?? null;
  const firstName = (user?.fullName || user?.name || 'Teacher').split(' ')[0];
  const { subjects, students } = useClassData();
  const rechecks = useRechecks();
    const { SUBJECT_NAMES, earlyWarningFlags, performanceGroups, recentUpdates, loading, error } =
    useTeacherData();

  const openRechecks = useMemo(
    () => rechecks.filter((r) => r.status === 'in-review').length,
    [rechecks]
  );

  const stats = useMemo(
    () => [
      { key: 'students', icon: Users, value: students.length, label: 'Total Students', color: '#eb7f31' },
      { key: 'subjects', icon: BookOpen, value: subjects.length, label: 'Active Subjects', color: '#d98a00' },
      { key: 'flags', icon: AlertTriangle, value: earlyWarningFlags.length, label: 'Early Warning Flags', color: '#e45742' },
      { key: 'rechecks', icon: FileSearch, value: openRechecks, label: 'Re-check Requests', color: '#972828' },
    ],
    [students.length, subjects.length, earlyWarningFlags.length, openRechecks]
  );

  return (
    <TeacherLayout activeKey="dashboard" title="DASHBOARD">
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.heroEyebrow}>Your class at a glance</p>
          <h2 className={styles.heroTitle}>
            {getGreeting()}, {firstName}
          </h2>
          <p className={styles.heroSub}>
            You have {plural(openRechecks, 're-check request')} waiting and{' '}
            {plural(earlyWarningFlags.length, 'early warning flag')} that need your attention.
          </p>
          <div className={styles.heroActions}>
            <a href="#recheck-queue" className={styles.heroPrimary}>
            Review requests
            </a>
            <Link to={TEACHER_ROUTES.SUBJECTS} className={styles.heroGhost}>
              View students
            </Link>
          </div>
        </div>

        <div className={styles.heroStats}>
          {stats.map(({ key, ...rest }) => (
            <StatCard key={key} {...rest} />
          ))}
        </div>
      </section>
            {loading && <p className={styles.note}>Loading dashboard...</p>}
      {error && <p className={styles.note}>{error}</p>}
      <div className={styles.content}>
        <div className={styles.column}>
          <EarlyWarningFlags flags={earlyWarningFlags} />
          <PerformanceChart subjects={SUBJECT_NAMES} groups={performanceGroups} />
        </div>
        <div className={styles.column}>
          <RecheckRequests requests={rechecks} />
          <RecentUpdates updates={recentUpdates} />
        </div>
      </div>
    </TeacherLayout>
  );
}