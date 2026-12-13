import { Navigate, Outlet, useLocation } from 'react-router-dom';
import * as authService from '../features/auth/services/authService.js';
import { ROUTES } from './paths.js';

const DIAGNOSTIC_ROUTES = [
  ROUTES.DIAGNOSTIC,
  ROUTES.DIAGNOSTIC_SUBJECTS,
  ROUTES.DIAGNOSTIC_TEST,
  ROUTES.DIAGNOSTIC_RESULTS,
]; //array of routes nga related sa diagnostic, para ma check kung ang current route kay usa sa mga diagnostic routes

export function RequireAuth() {
  const user = authService.getCurrentUser?.() ?? null;
  const location = useLocation();

  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;
  if (!user.userId) return <Navigate to={ROUTES.LOGIN} replace />;
  if (
    user.role === 'student' &&
    !user.hasCompletedDiagnostic &&
    !DIAGNOSTIC_ROUTES.includes(location.pathname)
  ) {
    return <Navigate to={ROUTES.DIAGNOSTIC} replace />;
  }

  return <Outlet />;
  //guard number 1
  //ari mo agi ng mga route nga nag require og authentication
  //if wala kay user or wala kay userId
  //i redirect ka sa login page
  // if student ka ug wala pa ka nakahuman sa diagnostic
  // i redirect ka sa diagnostic page.
}

export function RequireRole({ role }) {
  const user = authService.getCurrentUser?.() ?? null;

  if (!user || !user.userId) return <Navigate to={ROUTES.LOGIN} replace />;
  if (user.role !== role) return <Navigate to={ROUTES.HOME} replace />;

  return <Outlet />;
  //guard number 2
  //ari mo agi ng mga route nga nag require og specific role
  //if wala kay user or wala kay userId
  //i redirect ka sa login page
  //if dili ka parehas sa role nga gi require sa route
  //i redirect ka sa home page.
}

export default function RequireDiagnostic() {
  const user = authService.getCurrentUser?.() ?? null;

  if (!user || !user.userId) return <Navigate to={ROUTES.LOGIN} replace />;
  if (!user.hasCompletedDiagnostic) return <Navigate to={ROUTES.DIAGNOSTIC} replace />;

  return <Outlet />;
  //guard number 3
  //ari mo agi ng mga route nga nag require og diagnostic completion
  //if wala kay user or wala kay userId
  //i redirect ka sa login page
  //if student ka ug wala pa ka nakahuman sa diagnostic
  //i redirect ka sa diagnostic page.
}