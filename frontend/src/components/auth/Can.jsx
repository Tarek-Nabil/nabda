// Nabda PermissionGate Component (React JavaScript Only)
import React from "react";
import { useAuth } from "../../context/AuthContext";
import { hasPermission, hasRole } from "../../services/permissions";

/**
 * Conditionally renders children if the authenticated user has the specified permission or role.
 */
export function Can({ do: permission, role, roles, fallback = null, children }) {
  const { user } = useAuth();

  if (permission && !hasPermission(user, permission)) {
    return fallback;
  }

  if (role && !hasRole(user, [role])) {
    return fallback;
  }

  if (roles && roles.length > 0 && !hasRole(user, roles)) {
    return fallback;
  }

  return <>{children}</>;
}
