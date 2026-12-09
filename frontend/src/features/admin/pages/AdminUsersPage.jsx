import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import AdminLayout from '../components/AdminLayout.jsx';
import EnrollmentPanel from '../components/EnrollmentPanel.jsx';
import { getAdminUsers } from '../services/adminService.js';
import { formatDate } from '../utils/format.js';
import widgets from '../components/AdminWidgets.module.css';
import styles from './AdminUsersPage.module.css';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'student', label: 'Students' },
  { value: 'teacher', label: 'Teachers' },
  { value: 'admin', label: 'Admins' },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    getAdminUsers({ signal: controller.signal })
      .then(setUsers)
      .catch((loadError) => {
        if (loadError.name !== 'AbortError') setError(loadError.message);
      });
    return () => controller.abort();
  }, []);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (users ?? []).filter((u) => {
      if (filter !== 'all' && u.role !== filter) return false;
      if (!term) return true;
      return [u.fullName, u.email, u.schoolId].some((v) => (v ?? '').toLowerCase().includes(term));
    });
  }, [users, filter, query]);

  return (
    <AdminLayout activeKey="users" title="USERS">
      {error ? (
        <p className={styles.error} role="alert">{error}</p>
      ) : !users ? (
        <p className={styles.loading} role="status">Loading users…</p>
      ) : (
        <>
        <section className={widgets.resultsSection} aria-labelledby="admin-users-heading">
          <div className={widgets.sectionHeading}>
            <div>
              <h2 id="admin-users-heading">All users</h2>
              <p>{visible.length} of {users.length} accounts</p>
            </div>
          </div>

          <div className={styles.toolbar}>
            <div className={styles.tabs} role="group" aria-label="Filter by role">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  className={`${styles.tab} ${filter === f.value ? styles.tabActive : ''}`}
                  aria-pressed={filter === f.value}
                  onClick={() => setFilter(f.value)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <label className={styles.search}>
              <Search size={14} aria-hidden="true" />
              <input
                type="search"
                placeholder="Search name, email or ID"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search users"
              />
            </label>
          </div>

          <div className={widgets.tableScroller}>
            <table className={widgets.table}>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Details</th>
                  <th scope="col">Joined</th>
                </tr>
              </thead>
              <tbody>
                {visible.length === 0 ? (
                  <tr>
                    <td colSpan="6" className={widgets.emptyCell}>No users match.</td>
                  </tr>
                ) : (
                  visible.map((u) => (
                    <tr key={u.userId}>
                      <td>{u.schoolId}</td>
                      <th scope="row">{u.fullName}</th>
                      <td>{u.email}</td>
                      <td>
                        <span className={`${widgets.badge} ${widgets[u.role] ?? widgets.admin}`}>{u.role}</span>
                      </td>
                      <td>{u.detail || '—'}</td>
                      <td>{formatDate(u.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <EnrollmentPanel users={users} />
        </>
      )}
    </AdminLayout>
  );
}