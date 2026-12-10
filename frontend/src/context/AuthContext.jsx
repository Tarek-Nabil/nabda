// Nabda Central Auth & Access Control Context (React JavaScript Only)
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiService } from "../services/api";
import {
  ROLES,
  normalizeRole,
  hasPermission as checkPermission,
  hasRole as checkRole,
} from "../services/permissions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedToken = localStorage.getItem("nabda_token");
      const savedUser = localStorage.getItem("nabda_user");
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Failed to restore auth session:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await apiService.login(email, password);
    setUser(res.user);
    setToken(res.token);
    return res;
  };

  const logout = () => {
    localStorage.removeItem("nabda_token");
    localStorage.removeItem("nabda_user");
    setUser(null);
    setToken(null);
  };

  /**
   * Switch the active user role dynamically (useful for multi-role platform demo and testing)
   */
  const switchRole = useCallback((newRole, hospitalId = "minya-intl") => {
    const norm = normalizeRole(newRole);
    const updatedUser = {
      id: user?.id || "u-demo",
      name:
        norm === ROLES.SUPER_ADMIN
          ? "مشرف المنظومة العام"
          : norm === ROLES.HOSPITAL_MANAGER
          ? "مدير المستشفى"
          : norm === ROLES.HOSPITAL_STAFF
          ? "طاقم الاستقبال والطوارئ"
          : "مواطن / مريض",
      email:
        norm === ROLES.SUPER_ADMIN
          ? "admin@nabda.eg"
          : norm === ROLES.HOSPITAL_MANAGER
          ? "manager@minya.eg"
          : norm === ROLES.HOSPITAL_STAFF
          ? "staff@minya.eg"
          : "patient@nabda.eg",
      role: norm,
      hospitalId: norm === ROLES.SUPER_ADMIN || norm === ROLES.PATIENT ? null : hospitalId,
    };
    const demoToken = "mock_token_" + Date.now();
    localStorage.setItem("nabda_token", demoToken);
    localStorage.setItem("nabda_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
    setToken(demoToken);
  }, [user]);

  const currentRole = normalizeRole(user?.role);

  const hasPermission = useCallback(
    (permission) => checkPermission(currentRole, permission),
    [currentRole]
  );

  const hasRole = useCallback(
    (requiredRole) => checkRole(currentRole, requiredRole),
    [currentRole]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: currentRole,
        loading,
        login,
        logout,
        switchRole,
        hasPermission,
        hasRole,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
