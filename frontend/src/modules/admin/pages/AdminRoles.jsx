// Nabda Super Admin - Central Roles & Permissions Matrix
import React, { useState } from "react";
import {
  ROLES,
  ROLE_LABELS,
  ROLE_BADGE_CLASSES,
  PERMISSIONS,
  PERMISSION_DESCRIPTIONS,
  ROLE_PERMISSIONS,
} from "../../../services/permissions";
import { useAuth } from "../../../context/AuthContext";

export function AdminRoles() {
  const { role: currentRole, switchRole } = useAuth();
  const [selectedRole, setSelectedRole] = useState(ROLES.SUPER_ADMIN);
  const [toastMsg, setToastMsg] = useState("");

  const allPermissions = Object.values(PERMISSIONS);
  const allRoles = Object.values(ROLES);

  const handleRoleSwitch = (r) => {
    switchRole(r);
    setToastMsg(`تم تفعيل دور «${ROLE_LABELS[r]}» بنجاح في الجلسة الحالية.`);
    setTimeout(() => setToastMsg(""), 4000);
  };

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">مصفوفة الأدوار والصلاحيات (RBAC / PBAC)</h2>
          <p className="text-muted small mb-0">
            التحكم المركزي في الصلاحيات الـ 15 ومستويات الوصول للأدوار الـ 4 بمنظومة نبضة
          </p>
        </div>
      </div>

      {toastMsg && (
        <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-check-circle-fill me-2 ms-1" />
          {toastMsg}
        </div>
      )}

      {/* Role Switcher Sandbox for QA & Verification */}
      <div className="nb-card p-4 mb-4 shadow-sm border-primary">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <i className="bi bi-person-fill-gear fs-4 text-primary" />
              <h3 className="fs-5 fw-bold mb-0">محاكي اختبار الأدوار السريع (Testing Sandbox)</h3>
            </div>
            <p className="text-muted small mb-0">
              الدور النشط حالياً لجلسة المتصفح:{" "}
              <span className={`badge ${ROLE_BADGE_CLASSES[currentRole]} px-2 py-1 fs-xs`}>
                {ROLE_LABELS[currentRole] || currentRole}
              </span>
            </p>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            {allRoles.map((r) => (
              <button
                key={r}
                className={`btn btn-sm ${currentRole === r ? "btn-primary shadow-sm" : "btn-outline-secondary"}`}
                onClick={() => handleRoleSwitch(r)}
              >
                {currentRole === r && <i className="bi bi-check-lg me-1 ms-1" />}
                تبديل إلى {ROLE_LABELS[r]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Permissions Matrix Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table align-middle">
            <thead>
              <tr>
                <th style={{ width: "240px" }}>مفتاح الصلاحية (Permission Key)</th>
                <th>الوصف الطبي والتشغيلي</th>
                {allRoles.map((r) => (
                  <th key={r} className="text-center" style={{ width: "140px" }}>
                    <div className="fw-bold fs-xs">{ROLE_LABELS[r]}</div>
                    <small className="text-muted fs-xxs">{r}</small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allPermissions.map((perm) => (
                <tr key={perm}>
                  <td>
                    <span className="badge bg-light text-dark border font-monospace fs-xs px-2 py-1">
                      {perm}
                    </span>
                  </td>
                  <td>
                    <span className="text-dark fw-semibold fs-sm">
                      {PERMISSION_DESCRIPTIONS[perm] || perm}
                    </span>
                  </td>
                  {allRoles.map((r) => {
                    const granted = ROLE_PERMISSIONS[r]?.includes(perm);
                    return (
                      <td key={r} className="text-center">
                        {granted ? (
                          <span
                            className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1"
                            title="مسموح"
                          >
                            <i className="bi bi-check-circle-fill me-1" />
                            ممنوحة
                          </span>
                        ) : (
                          <span
                            className="badge bg-secondary-subtle text-muted px-2 py-1"
                            title="محظور"
                          >
                            <i className="bi bi-dash-circle me-1" />
                            محظورة
                          </span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
