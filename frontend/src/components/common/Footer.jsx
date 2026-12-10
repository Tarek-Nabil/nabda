// Nabda Footer Component — Professional Multi-Column Layout
import React from "react";
import { Link } from "react-router-dom";
import { IMAGES } from "../../utils/constants";

export function Footer() {
  return (
    <footer className="bl-footer">
      <div className="container">
        <div className="row g-4 pb-4">
          {/* Brand Column */}
          <div className="col-lg-4 col-md-6">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className="bl-logo-img-wrap" style={{ height: 64 }}>
                <img src={IMAGES.logo} alt="شعار نبضة الرسمي" className="bl-logo-img" />
              </span>
              <span className="fw-bold fs-4" style={{ color: "var(--bl-primary-dark)" }}>نبضة</span>
            </div>
            <p className="bl-footer-desc">
              دليل وحجز الأسرة بالمستشفيات — ابحث عن السرير المناسب، قارن بين المستشفيات، وقدّم طلبك بسهولة.
            </p>
            <div className="bl-footer-region">
              <i className="bi bi-geo-alt-fill" />
              <span>محافظة المنيا — مصر</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="bl-footer-heading">روابط سريعة</h6>
            <ul className="bl-footer-links">
              <li><Link to="/">الرئيسية</Link></li>
              <li><Link to="/search">ابحث عن سرير</Link></li>
              <li><Link to="/my-requests">طلباتي</Link></li>
              <li><Link to="/how">كيف تعمل</Link></li>
            </ul>
          </div>

          {/* More Links */}
          <div className="col-lg-2 col-md-3 col-6">
            <h6 className="bl-footer-heading">معلومات</h6>
            <ul className="bl-footer-links">
              <li><Link to="/about">عن نبضة</Link></li>
              <li><Link to="/emergency">إرشادات الطوارئ</Link></li>
              <li><Link to="/hospital/login">بوابة المستشفيات</Link></li>
              <li><Link to="/admin/login">بوابة الإشراف</Link></li>
            </ul>
          </div>

          {/* Emergency Info */}
          <div className="col-lg-4 col-md-6">
            <h6 className="bl-footer-heading">الطوارئ</h6>
            <div className="bl-footer-emergency">
              <div className="bl-footer-emergency-icon">
                <i className="bi bi-telephone-fill" />
              </div>
              <div>
                <div className="fw-bold mb-1">الإسعاف والطوارئ: 123</div>
                <div className="small opacity-75">
                  نبضة ليست خدمة طوارئ — في الحالات الحرجة اتصل فوراً بالإسعاف.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="bl-footer-bottom">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
            <div className="small">
              © {new Date().getFullYear()} نبضة — جميع الحقوق محفوظة
            </div>
            <div className="bl-footer-demo">
              <i className="bi bi-flask me-1" />
              منصة تجريبية لمحافظة المنيا
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
