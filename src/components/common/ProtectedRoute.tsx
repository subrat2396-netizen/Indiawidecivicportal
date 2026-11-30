import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { RoleCategory } from '@/types/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requireAuth?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
  requireAuth = true,
}) => {
  const { user, isAuthenticated } = useAuth();

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user) {
    const isAllowed = allowedRoles.some((role) => {
      if (role === 'worker') return user.role === 'worker' || user.role.startsWith('worker_');
      if (role === 'admin') return user.role === 'dept_admin' || user.role === 'super_admin';
      if (role === 'officer') return user.role === 'officer' || user.role === 'dept_admin' || user.role === 'super_admin';
      return user.role === role;
    });

    if (!isAllowed) {
      return <Navigate to="/access-denied" replace />;
    }
  }

  return <>{children}</>;
};
