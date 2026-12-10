//ari ang routing, whats here should match sa backend routes and frontend
//ang route nag hold sa path or url ex: ROUTES.LOGIN = imbis '/login'
export const ROUTES = {
  HOME: '/', //landing page which is the first thing
  LOGIN: '/login', //url use or path padong sa Login page
  LOGOUT: '/logout', //url use or path padong sa Logout page
  PROFILE: '/profile', //url use or path padong sa Profile page
  REGISTER: '/register/:role', //url use or path padong sa Register page
  FORGOT_PASSWORD: '/forgot-password', //url use or path padong sa Forgot Password page
  RESET_PASSWORD: '/reset-password', //url use or path padong sa Reset Password page
  DASHBOARD_STUDENT: '/student/dashboard', //url use or path padong sa Student Dashboard page
  PERFORMANCE_STUDENT: '/student/performance', //url use or path padong sa Student Performance page
  DASHBOARD_TEACHER: '/teacher/dashboard', //url use or path padong sa Teacher Dashboard page
  DASHBOARD_ADMIN: '/admin/dashboard', //url use or path padong sa Admin Dashboard page
  DIAGNOSTIC: '/student/diagnostic', //url use or path padong sa Diagnostic page
  DIAGNOSTIC_SUBJECTS: '/student/diagnostic/subjects', //url use or path padong sa Diagnostic Subjects page
  DIAGNOSTIC_TEST: '/student/diagnostic/test', //url use or path padong sa Diagnostic Test page
  DIAGNOSTIC_RESULTS: '/student/diagnostic/results', //url use or path padong sa Diagnostic Results page
};

export const registerPath = (role) => `/register/${role}`;
//role - admin, student, teacher
//get pd ni sya adto sa backend sa user controller
//
