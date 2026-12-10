// Nabda ProtectedRoute Guard (React JavaScript Only)
import React from "react";
import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { hasPermission, hasRole } from "../../services/permissions";
import { Forbidden } from "./Forbidden";

export function ProtectedRoute({
  children,
  requiredRole,
  allowedRoles,
  requiredPermission,
  portal = "hospital", // "admin" | "hospital" | "patient"
}) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100" dir="rtl">
        <div className="text-center">
          <div className="spinner-border text-primary" role="status" />
          <p className="mt-2 text-muted fw-bold">جاري التحقق من هوية وصلاحيات المستخدم...</p>
        </div>
      </div>
    );
  }

  // Not authenticated -> redirect to login
  if (!isAuthenticated || !user) {
    const loginTarget = portal === "admin" ? "/admin/login" : "/hospital/login";
    return <Navigate to={loginTarget} state={{ from: location }} replace />;
  }

  // Role check
  if (requiredRole && !hasRole(user, [requiredRole])) {
    return <Forbidden portal={portal} reason={`هذا القسم يتطلب رتبة: ${requiredRole}`} />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !hasRole(user, allowedRoles)) {
    return <Forbidden portal={portal} reason="حسابك لا يمتلك الرتبة المعتمدة للوصول لهذه الصفحة" />;
  }

  // Permission check
  if (requiredPermission && !hasPermission(user, requiredPermission)) {
    return (
      <Forbidden
        portal={portal}
        reason={`حسابك لا يمتلك إذن الوصول المطلوب: ${requiredPermission}`}
      />
    );
  }

  return children || <Outlet />;
}
