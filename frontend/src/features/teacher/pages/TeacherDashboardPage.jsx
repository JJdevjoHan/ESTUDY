import { useMemo } from 'react';
import { BookOpen, FileSearch } from 'lucide-react';
import * as authService from '../../auth/services/authService.js';
import TeacherLayout from '../components/TeacherLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import RecheckRequests from '../components/RecheckRequests.jsx';
import { useRechecks } from '../store/recheckStore.js';
import { useSubjects } from '../store/subjectStore.js';
import styles from './TeacherDashboardPage.module.css';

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
  const { subjects } = useSubjects();
  const rechecks = useRechecks();

  const openRechecks = useMemo(
    () => rechecks.filter((r) => r.status === 'in-review').length,
    [rechecks]
  );

  const stats = useMemo(
    () => [
      { key: 'subjects', icon: BookOpen, value: subjects.length, label: 'Active Subjects', color: '#d98a00' },
      { key: 'rechecks', icon: FileSearch, value: openRechecks, label: 'Re-check Requests', color: '#972828' },
    ],
    [subjects.length, openRechecks]
  );

  return (
    <TeacherLayout activeKey="dashboard">
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.heroEyebrow}>Your class at a glance</p>
          <h2 className={styles.heroTitle}>
            {getGreeting()}, {firstName}
          </h2>
          <p className={styles.heroSub}>
            You have {plural(openRechecks, 're-check request')} waiting for your review.
          </p>
        </div>

        <div className={styles.heroStats}>
          {stats.map(({ key, ...rest }) => (
            <StatCard key={key} {...rest} />
          ))}
        </div>
      </section>

      <div className={styles.content}>
        <RecheckRequests requests={rechecks} />
      </div>
    </TeacherLayout>
  );
}