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

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { user, isLoading, postLogoutRedirect } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-transparent p-6 sm:p-10 max-w-6xl mx-auto space-y-6">
        <Skeleton className="h-14 w-72" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!user) {
    if (postLogoutRedirect) {
      return <Navigate to={postLogoutRedirect} replace />;
    }
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <ForbiddenPage />;
  }

  return <>{children}</>;
};
