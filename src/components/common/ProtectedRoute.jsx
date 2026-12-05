import React from 'react';
import { Navigate } from 'react-router-dom';
import { useApp } from '../../context/useApp';

/**
 * Enforces persona-level privacy by requiring an active authenticated session
 * matching `allowedRole`. Unauthenticated or mismatched-role visitors are
 * redirected to that persona's dedicated login webpage.
 */
export default function ProtectedRoute({ allowedRole, children }) {
  const { currentUser } = useApp();

  if (!currentUser || currentUser.role !== allowedRole) {
    return <Navigate to={`/${allowedRole}/login`} replace />;
  }

  return children;
}
