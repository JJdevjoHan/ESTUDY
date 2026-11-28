import estudyLogo from '../../../assets/images/estudy-logo-white.svg';
import Sidebar from '../../../components/layout/Sidebar/Sidebar.jsx';
import * as authService from '../../auth/services/authService.js';
import { ADMIN_NAV } from '../data/adminNav.js';
import AdminTopbar from './AdminTopbar.jsx';
import styles from './AdminLayout.module.css';

// same layout as the teacher (sidebar on the right), gray theme
export default function AdminLayout({ activeKey = 'dashboard', title, children }) {
  const user = authService.getCurrentUser?.() ?? null;
  const fullName = user?.fullName || user?.name || 'Admin';

  return (
    <div className={styles.shell}>
      <Sidebar
        theme="admin"
        side="right"
        logo={estudyLogo}
        items={ADMIN_NAV.main}
        bottomItems={ADMIN_NAV.bottom}
        activeKey={activeKey}
        user={{ fullName, roleLabel: 'Administrator' }}
        label="Admin navigation"
      />
      <div className={styles.main}>
        <AdminTopbar title={title} />
        {children}
      </div>
    </div>
  );
}
