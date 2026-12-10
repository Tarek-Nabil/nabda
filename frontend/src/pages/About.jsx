// Nabda About Page (React JavaScript Only)
import React from "react";
import { Link } from "react-router-dom";
import { EmergencyNote } from "../components/common/CommonBits";

export function About() {
  const pillars = [
    {
      icon: "bi-activity",
      title: "الشفافية اللحظية لمخزون الأسرّة",
      desc: "ربط رقمي بين أقسام الطوارئ والعناية المركزة لتحديث إشغال وشواغر الأسرّة أولاً بأول وتقليل وقت البحث الحرج.",
    },
    {
      icon: "bi-geo-alt-fill",
      title: "التركيز الجغرافي الذكي بمحافظة المنيا",
      desc: "تغطية شاملة لمراكز وقرى المحافظة من المنيا الكبرى وملوي وبني مزار وسمالوط وأبو قرقاص لضمان سرعة الوصول.",
    },
    {
      icon: "bi-shield-check",
      title: "حماية بيانات المريض والخصوصية",
      desc: "لا نطلب سوى بيانات التواصل الضرورية للطلب، ولا يتم نشر أي بيانات طبية أو شخصية للعامة على المنصة.",
    },
    {
      icon: "bi-diagram-3-fill",
      title: "منظومة تعاونية متعددة الأدوار",
      desc: "بوابات مخصصة للمواطنين، طواقم الاستقبال، مديري المستشفيات، ومشرفي وزارة الصحة لتكامل المنظومة الصحية.",
    },
  ];

  return (
    <div className="container py-5" dir="rtl">
      <div className="max-w-4xl mx-auto">
        {/* Hero Banner */}
        <div className="text-center mb-5">
          <span className="badge bg-mint text-primary-dark px-3 py-2 rounded-pill fw-bold mb-3 fs-6">
            <i className="bi bi-heart-pulse-fill text-danger me-1 ms-1" /> المبادرة الرقمية للرعاية الحرجة
          </span>
          <h1 className="bl-h1 display-5 fw-bold mb-3">عن منظومة «نبضة»</h1>
          <p className="bl-muted fs-5 leading-relaxed max-w-2xl mx-auto">
            نبضة هي منصة رقمية مجتمعية جاهزة للذكاء الاصطناعي، صُممت لمساعدة أهالي محافظة المنيا في العثور السريع
            على أسرّة الرعاية المركزة وحضانات الأطفال وأسرّة الطوارئ الشاغرة دون وسيط أو تأخير.
          </p>
        </div>

        <EmergencyNote />

        {/* Mission & Vision */}
        <div className="row g-4 my-4">
          <div className="col-md-6">
            <div className="bl-card p-4 h-100 border-start border-4 border-primary">
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-compass-fill fs-3 text-primary" />
                <h2 className="bl-h3 mb-0">رسالتنا</h2>
              </div>
              <p className="bl-muted leading-relaxed mb-0">
                إنقاذ الأرواح في الدقائق الحرجة عبر إتاحة معلومات شفافة ودقيقة حول توفر الأسرّة الطبية المجهزة، وتسهيل
                التواصل المباشر مع طواقم الطوارئ في مستشفيات المنيا الحكومية والخاصة والخيرية.
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="bl-card p-4 h-100 border-start border-4 border-info">
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="bi bi-eye-fill fs-3 text-info" />
                <h2 className="bl-h3 mb-0">رؤيتنا</h2>
              </div>
              <p className="bl-muted leading-relaxed mb-0">
                أن تصبح محافظة المنيا نموذجاً وطنياً رائداً في التحول الرقمي الصحي للتنسيق الطبي في حالات الطوارئ والرعاية
                الحرجة، مع تقليل نسب الوفيات الناتجة عن تعطل الوصول إلى سرير مجهز.
              </p>
            </div>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="my-5">
          <h2 className="bl-h2 text-center mb-4">ركائز المنظومة</h2>
          <div className="row g-4">
            {pillars.map((p, idx) => (
              <div className="col-md-6" key={idx}>
                <div className="bl-card p-4 h-100 d-flex gap-3">
                  <span className="bl-icon">
                    <i className={`bi ${p.icon}`} />
                  </span>
                  <div>
                    <h3 className="bl-h4">{p.title}</h3>
                    <p className="bl-muted mb-0 fs-sm">{p.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legal & Medical Notice */}
        <div className="bl-card p-4 bg-light border-0 rounded-4 my-4">
          <h3 className="bl-h4 text-dark mb-2">
            <i className="bi bi-shield-exclamation text-warning me-2 ms-1" />
            تنبيه قانوني وطبي هام
          </h3>
          <p className="bl-muted mb-2 fs-sm leading-relaxed">
            منظومة نبضة أداة استرشادية وتنسيقية رقمية ولا تمثل جهة تقديم خدمة إسعافية مباشرة، ولا تغني عن الاتصال بالإسعاف
            المصري (123). تأكيد الحجز يخضع للمعاينة والتقييم السريري من قبل الأطباء وطواقم الاستقبال في المستشفى المعني.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center mt-5 d-flex justify-content-center gap-3">
          <Link to="/search" className="btn bl-btn-primary btn-lg px-4">
            <i className="bi bi-search me-1 ms-1" /> ابحث عن سرير شاغر
          </Link>
          <Link to="/emergency" className="btn btn-outline-danger btn-lg px-4">
            <i className="bi bi-telephone-plus-fill me-1 ms-1" /> إرشادات الطوارئ
          </Link>
        </div>
      </div>
    </div>
  );
}
