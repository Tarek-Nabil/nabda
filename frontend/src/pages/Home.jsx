// Nabda Home Page (React JavaScript Only)
import React from "react";
import { Link } from "react-router-dom";
import { IMAGES } from "../utils/constants";
import { SearchForm } from "../components/forms/SearchForm";
import { EmergencyNote } from "../components/common/CommonBits";

export function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="bl-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 bl-fade">
              <span className="bl-pill mb-3">
                <i className="bi bi-hospital" /> المستشفيات بمحافظة المنيا
              </span>
              <h1 className="bl-h1">سرير مناسب، في وقت أقل</h1>
              <p className="bl-lead">
                ابحث عن المستشفيات في المنيا، وقارن بين الأسرة والتجهيزات المتاحة في مكان واحد.
              </p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <a href="#search" className="btn bl-btn-primary btn-lg px-4">
                  <i className="bi bi-lightning-charge" /> بحث سريع عن سرير
                </a>
                <Link to="/how" className="btn bl-btn-outline btn-lg px-4">
                  كيفية الاستخدام
                </Link>
              </div>

              {/* Quick Trust Highlights */}
              <div className="d-flex flex-wrap gap-4 mt-4 pt-3 border-top" style={{ borderColor: "rgba(8, 127, 115, 0.15)" }}>
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-patch-check-fill text-primary fs-5" />
                  <span className="small fw-semibold text-muted">مستشفيات معتمدة بالمنيا</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-clock-history text-primary fs-5" />
                  <span className="small fw-semibold text-muted">تحديث مستمر للأسرة</span>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-shield-check text-primary fs-5" />
                  <span className="small fw-semibold text-muted">مجاني 100% وبدون تسجيل</span>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="bl-hero-img">
                <img
                  src={IMAGES.hero}
                  alt="غرفة مستشفى حديثة (صورة توضيحية)"
                  width={1600}
                  height={1008}
                />
                <div className="bl-hero-chip">
                  <i className="bi bi-shield-check" /> بدون حساب • مجاني • بالعربية
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section id="search" className="container bl-search-wrap">
        <div className="row justify-content-center">
          <div className="col-lg-10">
            <EmergencyNote />
            <SearchForm />
          </div>
        </div>
      </section>

      {/* Feature Highlights Section */}
      <section className="container py-5">
        <div className="row g-4 text-center">
          {[
            ["bi-sliders", "حدد احتياجك", "المنطقة ونوع السرير والتجهيزات المطلوبة."],
            ["bi-columns-gap", "قارن المستشفيات", "عدد الأسرة الشاغرة والتجهيزات الطبية والتقييمات."],
            ["bi-send-check", "أرسل طلبك", "يبقى الطلب في انتظار تأكيد المستشفى لحين المراجعة."],
          ].map(([icon, title, desc]) => (
            <div className="col-md-4" key={title}>
              <div className="bl-card p-4 h-100 bl-feature">
                <span className="bl-icon">
                  <i className={`bi ${icon}`} />
                </span>
                <h3 className="bl-h3 mt-3">{title}</h3>
                <p className="bl-muted mb-0">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
