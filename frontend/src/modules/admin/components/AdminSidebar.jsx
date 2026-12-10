// Nabda Super Admin Sidebar
import React from "react";
import { NavLink, Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { useAuth } from "../../../context/AuthContext";
import { IMAGES } from "../../../utils/constants";

export function AdminSidebar({ isOpen, onClose }) {
  const { applications, hospitals } = usePlatform();
  const { user, logout } = useAuth();
  const pendingApps = applications.filter((a) => a.status === "pending").length;

  return (
    <>
      {isOpen && <div className="nb-backdrop d-lg-none" onClick={onClose} />}
      <aside className={`nb-sidebar ${isOpen ? "show" : ""}`}>
        <div className="nb-sidebar-header">
          <Link to="/admin/dashboard" className="nb-sidebar-brand" onClick={onClose}>
            <div className="nb-sidebar-logo-icon">
              <img src={IMAGES.logo} alt="شعار نبضة الرسمي" className="nb-sidebar-logo-img" />
            </div>
            <div>
              <div className="fs-5 fw-bold leading-none">نبضة — الإشراف</div>
              <small className="text-white-50 fs-xs">Super Admin Portal</small>
            </div>
          </Link>
          <button className="btn btn-sm text-white d-lg-none" onClick={onClose}>
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <ul className="nb-sidebar-nav">
          <div className="nb-nav-section-title">لوحة التحكم والتحليلات</div>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-grid-1x2-fill" />
              <span>نظرة عامة ومؤشرات</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/reports"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-graph-up-arrow" />
              <span>التقارير والإحصاءات</span>
            </NavLink>
          </li>

          <div className="nb-nav-section-title">إدارة الصروح الطبية</div>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/hospitals"
              end
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-hospital-fill" />
              <span>المستشفيات المسجلة</span>
              <span className="badge bg-light text-dark nb-badge-pill">{hospitals.length}</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/hospitals/new"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-plus-circle-fill" />
              <span>إضافة مستشفى جديد</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/applications"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-inbox-fill" />
              <span>طلبات الانضمام</span>
              {pendingApps > 0 && (
                <span className="badge bg-warning text-dark nb-badge-pill">{pendingApps} جديد</span>
              )}
            </NavLink>
          </li>

          <div className="nb-nav-section-title">المواطنون والرقابة</div>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/complaints"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-chat-square-text-fill" />
              <span>شكاوى المواطنين</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/activity"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-clock-history" />
              <span>سجل النشاط العام</span>
            </NavLink>
          </li>

          <div className="nb-nav-section-title">الحسابات والمنظومة</div>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/accounts"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-person-badge-fill" />
              <span>حسابات الكوادر</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/roles"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-shield-lock-fill" />
              <span>مصفوفة الصلاحيات (RBAC)</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/admin/settings"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-gear-fill" />
              <span>إعدادات المنظومة</span>
            </NavLink>
          </li>

          <div className="nb-nav-section-title">روابط سريعة</div>
          <li className="nb-nav-item">
            <Link to="/hospital/dashboard" className="nb-nav-link" target="_blank">
              <i className="bi bi-box-arrow-up-left" />
              <span>بوابة المستشفيات</span>
            </Link>
          </li>
          <li className="nb-nav-item">
            <Link to="/" className="nb-nav-link" target="_blank">
              <i className="bi bi-globe2" />
              <span>موقع المرضى العام</span>
            </Link>
          </li>
        </ul>

        <div className="nb-sidebar-footer">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded-circle bg-danger text-white d-grid place-items-center fw-bold"
              style={{ width: "36px", height: "36px", fontSize: "0.85rem" }}
            >
              مشرف
            </div>
            <div className="flex-grow-1 overflow-hidden">
              <div className="text-white fw-bold text-truncate fs-sm">{user?.name || "مشرف المنصة المركزي"}</div>
              <div className="text-white-50 fs-xs text-truncate">{user?.email || "admin@nabda.eg"}</div>
            </div>
            <button
              onClick={logout}
              className="btn btn-sm btn-outline-light border-0"
              title="تسجيل الخروج"
            >
              <i className="bi bi-box-arrow-right" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
