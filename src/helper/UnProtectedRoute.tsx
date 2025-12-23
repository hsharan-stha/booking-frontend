import { Navigate } from "react-router-dom";
import { ReactNode } from "react";
import { useAuth } from "@/components/ContextApi/AuthContext";
import { LoadingData } from "./loadingData";
interface UnProtectedRouteProps {
  children: ReactNode;
}

const UnProtectedRoute = ({ children }: UnProtectedRouteProps) => {
  const { isAuthenticated, loading } = useAuth();

  // Wait until auth is loaded
  if (loading) return <LoadingData />;

  if (isAuthenticated) return <Navigate to="/" replace />;

  return <>{children}</>;
};

export default UnProtectedRoute;
