// src/components/ProtectedRoute.tsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

type Props = { children: React.ReactNode };

const ProtectedRoute: React.FC<Props> = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  // Prefer explicit isAuthenticated; fallback to user truthiness if needed
  const authed = typeof isAuthenticated === "boolean" ? isAuthenticated : !!user;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 to-purple-50">
        <span
          className="animate-spin rounded-full h-12 w-12 border-2 border-pink-200 border-t-pink-600"
          aria-label="Loading"
        />
      </div>
    );
  }

  if (!authed) {
    // Save only what we need to send the user back after login
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: { pathname: location.pathname, search: location.search } }}
      />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
