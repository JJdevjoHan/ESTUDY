import { ROUTES } from '../../../routes/paths.js';

export const ROLES = {
  STUDENT: 'student',
  TEACHER: 'teacher',
  ADMIN: 'admin', // log in only, admins are added in the database and cannot register
};


export const ROLE_CONFIG = {
  [ROLES.STUDENT]: {
    title: 'Student',
    description: 'Track my learning',
    emailLabel: 'School email',
    idLabel: 'Student ID',
    idPlaceholder: 'Enter your student ID',
  },
  [ROLES.TEACHER]: {
    title: 'Teacher / Instructor',
    description: 'Guide my class',
    emailLabel: 'Email',
    idLabel: 'Teacher ID',
    idPlaceholder: 'Enter your teacher ID',
  },
};

// only roles that can sign up (admin is not in ROLE_CONFIG on purpose)
export const isValidRole = (role) => Object.keys(ROLE_CONFIG).includes(role);


export const DASHBOARD_BY_ROLE = {
  [ROLES.STUDENT]: ROUTES.DASHBOARD_STUDENT,
  [ROLES.TEACHER]: ROUTES.DASHBOARD_TEACHER,
  [ROLES.ADMIN]: ROUTES.DASHBOARD_ADMIN,
};
