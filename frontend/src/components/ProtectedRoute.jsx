import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-studio-bg flex flex-col justify-center items-center">
        {/* Glowing loader */}
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-studio-border"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-studio-accent animate-spin"></div>
        </div>
        <p className="mt-4 text-studio-textMuted tracking-wider text-sm animate-pulse uppercase">Ak Bhuker Studio loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page and remember original location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to dashboard if they don't have role clearance
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
