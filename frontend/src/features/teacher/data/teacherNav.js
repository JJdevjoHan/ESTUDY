import { ClipboardList, LayoutDashboard, LogOut, Settings, User } from 'lucide-react';

import { ROUTES } from '../../../routes/paths.js';
import { TEACHER_ROUTES } from '../routes/teacherPaths.js';

export const TEACHER_NAV = {
  main: [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, to: ROUTES.DASHBOARD_TEACHER },
    { key: 'assessment', label: 'Assessment Maker', icon: ClipboardList, to: TEACHER_ROUTES.ASSESSMENT },
  ],
  bottom: [
    { key: 'profile', label: 'Profile', icon: User, to: ROUTES.PROFILE },
    { key: 'settings', label: 'Settings', icon: Settings },
    { key: 'logout', label: 'Log out', icon: LogOut, to: ROUTES.LOGOUT },
  ],
};