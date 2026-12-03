import { LayoutDashboard, LogOut, Settings, User, Users } from 'lucide-react';

import { ROUTES } from '../../../routes/paths.js';
import { ADMIN_ROUTES } from '../routes/adminPaths.js';

export const ADMIN_NAV = {
  main: [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, to: ADMIN_ROUTES.DASHBOARD },
    { key: 'users', label: 'Users', icon: Users, to: ADMIN_ROUTES.USERS },
  ],
  bottom: [
    { key: 'profile', label: 'Profile', icon: User, to: ROUTES.PROFILE },
    //{ key: 'settings', label: 'Settings', icon: Settings },
    { key: 'logout', label: 'Log out', icon: LogOut, to: ROUTES.LOGOUT },
  ],
};
