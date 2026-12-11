import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>Loading session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#b91c1c', marginBottom: '12px' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>You do not have Administrator permissions to view this section.</p>
        <a href="/" className="btn btn-primary">Return to Homepage</a>
      </div>
    );
  }

  return children;
}
