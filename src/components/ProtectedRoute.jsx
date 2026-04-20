import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requiredType }) {
  const { isAuthenticated, loading, userType } = useAuth();

  if (loading) {
    return (
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh'}}>
        <div style={{textAlign: 'center'}}>
          <div style={{fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem'}}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If a specific user type is required, check it
  if (requiredType && userType !== requiredType) {
    // Redirect to appropriate dashboard based on user type
    const redirectPath = userType === 'supplier' ? '/supplier/dashboard' : '/reservations';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
}
