// Nabda Hospital Portal Sidebar (Hospital-Isolated)
import React, { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { useAuth } from "../../../context/AuthContext";
import { Can } from "../../../components/auth/Can";
import { PERMISSIONS, ROLE_LABELS } from "../../../services/permissions";
import { apiService } from "../../../services/api";
import { IMAGES } from "../../../utils/constants";

export function HospitalSidebar({ isOpen, onClose }) {
  const { activeHospital, activeHospitalRequests, activeHospitalBeds, activeHospitalId } = usePlatform();
  const { user, role, logout } = useAuth();
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  const pendingCount = activeHospitalRequests.filter((r) => r.status === "pending").length;

  useEffect(() => {
    let mounted = true;
    apiService.getNotifications(activeHospitalId).then((list) => {
      if (mounted) {
        setUnreadNotifs(list.filter((n) => !n.read).length);
      }
    });
    return () => {
      mounted = false;
    };
  }, [activeHospitalId]);

  return (
    <>
      {isOpen && <div className="nb-backdrop d-lg-none" onClick={onClose} />}
      <aside className={`nb-sidebar ${isOpen ? "show" : ""}`}>
        <div className="nb-sidebar-header">
          <Link to="/hospital/dashboard" className="nb-sidebar-brand" onClick={onClose}>
            <div className="nb-sidebar-logo-icon">
              <img src={IMAGES.logo} alt="شعار نبضة الرسمي" className="nb-sidebar-logo-img" />
            </div>
            <div>
              <div className="fs-6 fw-bold leading-none text-truncate" style={{ maxWidth: "160px" }}>
                {activeHospital?.name || "بوابة المستشفى"}
              </div>
              <small className="text-white-50 fs-xs">
                {ROLE_LABELS[role] || "لوحة الكادر الطبي"}
              </small>
            </div>
          </Link>
          <button className="btn btn-sm text-white d-lg-none" onClick={onClose}>
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <ul className="nb-sidebar-nav">
          <div className="nb-nav-section-title">المتابعة والتشغيل</div>
          <li className="nb-nav-item">
            <NavLink
              to="/hospital/dashboard"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-speedometer2" />
              <span>مؤشرات المستشفى</span>
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/hospital/requests"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-inbox-fill" />
              <span>طلبات المرضى الواردة</span>
              {pendingCount > 0 && (
                <span className="badge bg-danger nb-badge-pill">{pendingCount} معلق</span>
              )}
            </NavLink>
          </li>
          <li className="nb-nav-item">
            <NavLink
              to="/hospital/notifications"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-bell-fill" />
              <span>مركز التنبيهات</span>
              {unreadNotifs > 0 && (
                <span className="badge bg-warning text-dark nb-badge-pill">{unreadNotifs} جديد</span>
              )}
            </NavLink>
          </li>

          <div className="nb-nav-section-title">الأسرّة والتجهيزات</div>
          <li className="nb-nav-item">
            <NavLink
              to="/hospital/beds"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-heart-pulse-fill" />
              <span>إدارة مخزون الأسرّة</span>
              <span className="badge bg-light text-dark nb-badge-pill">{activeHospitalBeds.length}</span>
            </NavLink>
          </li>

          <div className="nb-nav-section-title">الفريق والتدقيق</div>
          <Can do={PERMISSIONS.STAFF_VIEW}>
            <li className="nb-nav-item">
              <NavLink
                to="/hospital/staff"
                className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
                onClick={onClose}
              >
                <i className="bi bi-people-fill" />
                <span>طواقم وكوادر المستشفى</span>
              </NavLink>
            </li>
          </Can>
          <li className="nb-nav-item">
            <NavLink
              to="/hospital/activity"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-journal-text" />
              <span>سجل نشاط العمليات</span>
            </NavLink>
          </li>

          <div className="nb-nav-section-title">بيانات الصرح</div>
          <li className="nb-nav-item">
            <NavLink
              to="/hospital/profile"
              className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
              onClick={onClose}
            >
              <i className="bi bi-building-gear" />
              <span>الملف التعريفي للعامة</span>
            </NavLink>
          </li>
          <Can do={PERMISSIONS.SETTINGS_MANAGE}>
            <li className="nb-nav-item">
              <NavLink
                to="/hospital/settings"
                className={({ isActive }) => `nb-nav-link ${isActive ? "active" : ""}`}
                onClick={onClose}
              >
                <i className="bi bi-sliders" />
                <span>إعدادات القسم والسياسات</span>
              </NavLink>
            </li>
          </Can>

          <div className="nb-nav-section-title">الروابط الخارجية</div>
          <li className="nb-nav-item">
            <Link to={`/hospital/${activeHospital?.id}`} className="nb-nav-link" target="_blank">
              <i className="bi bi-box-arrow-up-left" />
              <span>معاينة صفحة المستشفى</span>
            </Link>
          </li>
          <li className="nb-nav-item">
            <Link to="/" className="nb-nav-link" target="_blank">
              <i className="bi bi-globe" />
              <span>بوابة المرضى</span>
            </Link>
          </li>
        </ul>

        <div className="nb-sidebar-footer">
          <div className="d-flex align-items-center gap-2">
            <div
              className="rounded-circle bg-primary text-white d-grid place-items-center fw-bold"
              style={{ width: "36px", height: "36px", fontSize: "0.8rem" }}
            >
              {user?.name ? user.name.substring(0, 2) : "طاقم"}
            </div>
            <div className="flex-grow-1 overflow-hidden">
              <div className="text-white fw-bold text-truncate fs-sm">{user?.name || "طاقم الاستقبال"}</div>
              <div className="text-white-50 fs-xs text-truncate">{ROLE_LABELS[role] || activeHospital?.name}</div>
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
