import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

interface AdminRouteProps {
  children: React.ReactElement;
}

export const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { user, role } = useAuth();

  if (!user || role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};
