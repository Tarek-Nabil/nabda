// Nabda Public Patient Navigation Bar — Professional Clean Design
import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useNabda } from "../../context/NabdaContext";
import { BookingsModal } from "./BookingsModal";
import { IMAGES } from "../../utils/constants";

export function Navbar() {
  const [navOpen, setNavOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const { requests, setBookingsModalOpen } = useNabda();

  // Close mobile nav on route change
  useEffect(() => {
    setNavOpen(false);
    setPortalsOpen(false);
  }, [location.pathname]);

  // Navbar shrink on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close portals dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setPortalsOpen(false);
      }
    };
    if (portalsOpen) {
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }
  }, [portalsOpen]);

  return (
    <>
      {/* Emergency Top Bar */}
      <div className="bl-topbar">
        <div className="container d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-info-circle-fill" />
            <span>نبضة منصة تجريبية — البيانات لغرض المحاكاة فقط</span>
          </div>
          <a
            href="tel:123"
            className="bl-topbar-emergency"
          >
            <i className="bi bi-telephone-fill" />
            <span>طوارئ 123</span>
          </a>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className={`navbar navbar-expand-lg bl-nav sticky-top ${scrolled ? "bl-nav-scrolled" : ""}`}>
        <div className="container">
          {/* Brand / Logo */}
          <Link to="/" className="navbar-brand bl-logo">
            <span className="bl-logo-img-wrap">
              <img src={IMAGES.logo} alt="شعار نبضة الرسمي" className="bl-logo-img" />
            </span>
            <span className="bl-logo-text">نبضة</span>
          </Link>

          {/* Mobile Actions (before toggler) */}
          <div className="d-flex align-items-center gap-2 d-lg-none order-lg-last">
            {requests.length > 0 && (
              <button
                className="bl-nav-icon-btn"
                onClick={() => setBookingsModalOpen(true)}
                title="طلباتي"
              >
                <i className="bi bi-bookmark-heart-fill" />
                <span className="bl-nav-badge">{requests.length}</span>
              </button>
            )}
            <button
              className="navbar-toggler bl-nav-toggler"
              type="button"
              aria-label="القائمة"
              onClick={() => setNavOpen(!navOpen)}
            >
              <i className={`bi ${navOpen ? "bi-x-lg" : "bi-list"} fs-4`} />
            </button>
          </div>

          {/* Collapsible Nav Content */}
          <div className={`collapse navbar-collapse ${navOpen ? "show" : ""}`}>
            {/* Primary Links */}
            <ul className="navbar-nav ms-auto me-lg-3 bl-nav-links">
              <li className="nav-item">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => `nav-link bl-navlink ${isActive ? "active" : ""}`}
                >
                  <i className="bi bi-house-door d-lg-none me-2" />
                  الرئيسية
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/search"
                  className={({ isActive }) => `nav-link bl-navlink ${isActive ? "active" : ""}`}
                >
                  <i className="bi bi-search d-lg-none me-2" />
                  ابحث عن سرير
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/my-requests"
                  className={({ isActive }) => `nav-link bl-navlink ${isActive ? "active" : ""}`}
                >
                  <i className="bi bi-bookmark-check d-lg-none me-2" />
                  <span>طلباتي</span>
                  {requests.length > 0 && (
                    <span className="bl-navlink-badge">{requests.length}</span>
                  )}
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/how"
                  className={({ isActive }) => `nav-link bl-navlink ${isActive ? "active" : ""}`}
                >
                  <i className="bi bi-lightbulb d-lg-none me-2" />
                  كيف تعمل
                </NavLink>
              </li>
              <li className="nav-item d-lg-none">
                <NavLink
                  to="/emergency"
                  className={({ isActive }) => `nav-link bl-navlink ${isActive ? "active" : ""}`}
                >
                  <i className="bi bi-telephone-plus-fill me-2" />
                  إرشادات الطوارئ
                </NavLink>
              </li>
              <li className="nav-item d-lg-none">
                <NavLink
                  to="/about"
                  className={({ isActive }) => `nav-link bl-navlink ${isActive ? "active" : ""}`}
                >
                  <i className="bi bi-info-circle me-2" />
                  عن نبضة
                </NavLink>
              </li>
            </ul>

            {/* Right Action Buttons */}
            <div className="d-flex align-items-center gap-2 mt-3 mt-lg-0 bl-nav-actions">
              {/* Search CTA */}
              <Link
                to="/search"
                className="btn bl-btn-primary bl-nav-cta d-none d-lg-inline-flex"
              >
                <i className="bi bi-search" />
                <span>ابحث الآن</span>
              </Link>

              {/* Portals Dropdown */}
              <div className="dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className="btn bl-portals-btn"
                  onClick={() => setPortalsOpen(!portalsOpen)}
                  aria-expanded={portalsOpen}
                >
                  <i className="bi bi-grid-3x3-gap-fill" />
                  <span className="d-none d-sm-inline">دخول الكوادر</span>
                  <i className={`bi bi-chevron-down bl-chevron ${portalsOpen ? "open" : ""}`} />
                </button>

                {portalsOpen && (
                  <div className="bl-portals-menu shadow-lg">
                    <div className="bl-portals-header">
                      <i className="bi bi-buildings" />
                      <span>بوابات الإدارة والتشغيل</span>
                    </div>

                    <Link
                      to="/hospital/login"
                      className="bl-portal-item"
                      onClick={() => setPortalsOpen(false)}
                    >
                      <div className="bl-portal-icon hospital">
                        <i className="bi bi-hospital" />
                      </div>
                      <div className="bl-portal-info">
                        <div className="bl-portal-name">بوابة المستشفيات</div>
                        <div className="bl-portal-desc">لأطقم الاستقبال والأسرّة</div>
                      </div>
                      <i className="bi bi-arrow-left" />
                    </Link>

                    <div className="bl-portals-divider" />

                    <Link
                      to="/admin/login"
                      className="bl-portal-item"
                      onClick={() => setPortalsOpen(false)}
                    >
                      <div className="bl-portal-icon admin">
                        <i className="bi bi-shield-lock-fill" />
                      </div>
                      <div className="bl-portal-info">
                        <div className="bl-portal-name">بوابة الإشراف العام</div>
                        <div className="bl-portal-desc">إدارة المنظومة والمحافظة</div>
                      </div>
                      <i className="bi bi-arrow-left" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <BookingsModal />
    </>
  );
}
