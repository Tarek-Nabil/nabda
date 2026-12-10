// Nabda 403 Forbidden Access Page (React JavaScript Only)
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROLE_LABELS, normalizeRole } from "../../services/permissions";

export function Forbidden({ portal = "hospital", reason }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const roleTitle = ROLE_LABELS[normalizeRole(user?.role)] || "مستخدم مسجل";

  const homeTarget =
    portal === "admin"
      ? "/admin/dashboard"
      : portal === "hospital"
      ? "/hospital/dashboard"
      : "/";

  return (
    <div className="container py-5 text-center" dir="rtl">
      <div className="bl-card p-5 max-w-lg mx-auto shadow-sm border border-danger-subtle">
        <div
          className="rounded-circle bg-danger-subtle text-danger mx-auto d-grid place-items-center mb-3"
          style={{ width: "70px", height: "70px", fontSize: "2rem" }}
        >
          <i className="bi bi-shield-x" />
        </div>

        <h1 className="h3 fw-bold text-danger mb-2">403 — عذراً، الوصول غير مصرح به</h1>
        <p className="text-muted mb-3">
          أنت مسجل الدخول حالياً بحساب: <strong>{user?.name || user?.email}</strong> ({roleTitle}).
        </p>

        {reason && (
          <div className="alert alert-warning py-2 small mb-4">
            <i className="bi bi-exclamation-triangle-fill me-1" /> {reason}
          </div>
        )}

        <p className="small text-muted mb-4">
          وفقاً لسياسات التحكم في الوصول (RBAC)، هذه الشاشة أو العملية مقصورة على رتب محددة. يرجى مراجعة مسؤول المنظومة في حال كنت تعتقد أن هذا خطأ في الصلاحيات.
        </p>

        <div className="d-flex justify-content-center gap-2 flex-wrap">
          <button onClick={() => navigate(-1)} className="btn btn-outline-secondary px-3">
            <i className="bi bi-arrow-right me-1" /> الرجوع للخلف
          </button>
          <Link to={homeTarget} className="btn bl-btn-primary px-4">
            العودة للرئيسية المصرح بها
          </Link>
        </div>
      </div>
    </div>
  );
}
