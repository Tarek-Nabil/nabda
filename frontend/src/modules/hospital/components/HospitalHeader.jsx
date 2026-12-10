// Nabda Hospital Portal Topbar Header (with Hospital Switcher for Frontend Testing)
import React from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";

export function HospitalHeader({ onToggleSidebar, title }) {
  const { hospitals, activeHospitalId, setActiveHospitalId, activeHospital } = usePlatform();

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
          <i className="bi bi-hospital text-primary" />
          <span>{title || "لوحة إدارة المستشفى"}</span>
        </h1>
      </div>

      <div className="nb-topbar-actions">
        {/* Hospital Switcher dropdown - Clearly identified as a demo simulator utility */}
        <div className="d-flex align-items-center gap-2">
          <div className="d-none d-lg-flex flex-column text-end">
            <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle fs-xs py-1 px-2">
              <i className="bi bi-person-badge me-1" /> محاكاة الدخول (للتجربة)
            </span>
          </div>
          <select
            className="form-select form-select-sm"
            style={{ minWidth: "210px", fontWeight: "600" }}
            value={activeHospitalId}
            onChange={(e) => setActiveHospitalId(e.target.value)}
            title="تبديل الصرح الطبي لمحاكاة تجربة مستشفيات مختلفة"
          >
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} {h.status === "inactive" ? "(معطل)" : ""}
              </option>
            ))}
          </select>
        </div>

        <Link
          to={`/hospital/${activeHospital?.id}`}
          className="btn btn-sm btn-outline-primary d-none d-sm-inline-flex align-items-center gap-1"
          target="_blank"
        >
          <i className="bi bi-eye" />
          <span>صفحة الجمهور</span>
        </Link>
      </div>
    </header>
  );
}
