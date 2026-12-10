// Nabda Super Admin Topbar Header
import React from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";

export function AdminHeader({ onToggleSidebar, title }) {
  const { settings, resetAllPlatformData } = usePlatform();

  const handleReset = () => {
    if (window.confirm("هل تريد إعادة تعيين كافة بيانات المنصة إلى الوضع الافتراضي الأولي للمعاينة؟")) {
      resetAllPlatformData();
      window.location.reload();
    }
  };

  return (
    <header className="nb-topbar">
      <div className="d-flex align-items-center gap-3">
        <button
          className="btn btn-sm btn-outline-secondary d-lg-none"
          onClick={onToggleSidebar}
          aria-label="Toggle menu"
        >
          <i className="bi bi-list fs-5" />
        </button>
        <h1 className="nb-topbar-title">
          <i className="bi bi-shield-lock-fill text-primary" />
          <span>{title || "لوحة المشرف العام"}</span>
        </h1>
      </div>

      <div className="nb-topbar-actions">
        <span className="badge bg-mint text-primary-dark d-none d-md-inline-flex align-items-center gap-1 px-3 py-2 border rounded-pill">
          <i className="bi bi-geo-alt-fill text-success" />
          نطاق الخدمة: {settings.governorateName}
        </span>

        <button
          className="btn btn-sm btn-outline-danger d-none d-sm-inline-flex align-items-center gap-1"
          onClick={handleReset}
          title="إعادة ضبط بيانات النموذج الأولي"
        >
          <i className="bi bi-arrow-counterclockwise" />
          <span className="d-none d-md-inline">إعادة ضبط البيانات</span>
        </button>

        <Link to="/" className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1" target="_blank">
          <i className="bi bi-eye" />
          <span>عرض الموقع</span>
        </Link>
      </div>
    </header>
  );
}
