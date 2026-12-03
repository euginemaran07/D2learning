import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from '@shared/types/domain';
import { useAuth } from '../../app/AuthContext';
import { Skeleton } from '../../components/ui/Skeleton';
import { ForbiddenPage } from '../../pages/ForbiddenPage';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

function loginPathForDashboard(pathname: string): string {
  if (pathname.startsWith('/admin/dashboard')) return '/admin';
  if (pathname.startsWith('/mentor/dashboard') || pathname.startsWith('/teacher'))
    return '/mentor';
  if (pathname.startsWith('/student/dashboard')) return '/student';
  return '/login';
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, isLoading, postLogoutRedirect } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen p-8 max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (!user) {
    if (postLogoutRedirect) {
      return <Navigate to={postLogoutRedirect} replace />;
    }
    const next = encodeURIComponent(location.pathname + location.search);
    const loginPath = loginPathForDashboard(location.pathname);
    return <Navigate to={`${loginPath}?next=${next}`} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }

  return <>{children}</>;
};
