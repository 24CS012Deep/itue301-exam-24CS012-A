import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute Wrapper
 * Redirects unauthenticated users to `/` (LoginPage)
 */
export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page while saving the intended location
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // If specific roles required (e.g. admin)
  if (allowedRoles && !allowedRoles.includes(role)) {
    return (
      <div className="glass-card" style={{ maxWidth: '600px', margin: '4rem auto', padding: '2.5rem', textAlign: 'center' }}>
        <h2 style={{ color: 'var(--accent-rose)', marginBottom: '1rem' }}>Access Restricted</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Your current account role (<strong>{role}</strong>) does not have administrative privileges.
        </p>
        <Navigate to="/classes" replace />
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
