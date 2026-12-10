// Nabda Emergency Guidelines Page (React JavaScript Only)
import React from "react";
import { Link } from "react-router-dom";

export function Emergency() {
  const hotlines = [
    {
      title: "الإسعاف المصري المركزي",
      number: "123",
      badge: "طوارئ مجاني 24/7",
      desc: "لطلب سيارة إسعاف مجهزة ونقل الحالات الحرجة والحوادث الفورية.",
      icon: "bi-truck",
      bgClass: "bg-danger text-white",
    },
    {
      title: "طوارئ وزارة الصحة",
      number: "137",
      badge: "تحويل الحالات الحرجة",
      desc: "غرفة الرعايات المركزة المركزية لوزارة الصحة لتنسيق أسرّة الرعاية بين المستشفيات.",
      icon: "bi-telephone-inbound-fill",
      bgClass: "bg-primary text-white",
    },
    {
      title: "مركز السموم بالمنيا",
      number: "086-2342500",
      badge: "حالات التسمم ولدغات العقارب",
      desc: "استقبال واستشارات حالات التسمم الدوائي والغذائي واللدغات في المنيا.",
      icon: "bi-shield-shaded",
      bgClass: "bg-warning text-dark",
    },
    {
      title: "بنك الدم الإقليمي بالمنيا",
      number: "086-2364001",
      badge: "فصائل الدم ومشتقات البلازما",
      desc: "توفير أكياس الدم والبلازما والصفائح للحالات الجراحية والنزيف والولادات الحرجة.",
      icon: "bi-droplet-fill",
      bgClass: "bg-danger text-white",
    },
  ];

  const guidelines = [
    {
      step: "1",
      title: "في حالات توقف القلب أو الحوادث الجسيمة",
      desc: "اتصل فوراً بالإسعاف (123) ولا تنتظر الحجز الرقمي. ابدأ الإنعاش القلبي الرئوي إذا كنت مدرباً.",
    },
    {
      step: "2",
      title: "تجهيز التقارير الطبية السابقة",
      desc: "جهّز تقرير الخروج الأخير، الأشعات، وتخطيط القلب (ECG) لإرفاقه أو عرضه على طاقم الاستقبال فور الوصول.",
    },
    {
      step: "3",
      title: "حالات المبتسرين وحديثي الولادة",
      desc: "تأكد من اختيار نوع «سرير حضانة» مع تحديد الحاجة لجهاز تنفس صناعي للأطفال (CPAP/Mechanical Vent).",
    },
    {
      step: "4",
      title: "متابعة مسار الرحلة",
      desc: "تحرك إلى المستشفى فور إرسال الطلب، وتابع حالة القبول أو الحجز المؤقت عبر كود المرجع #NB-xxxx.",
    },
  ];

  return (
    <div className="container py-5" dir="rtl">
      {/* Alert Header */}
      <div className="alert alert-danger border-0 shadow-sm p-4 rounded-4 mb-4 text-center">
        <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
          <i className="bi bi-exclamation-triangle-fill fs-2" />
          <h1 className="bl-h2 text-danger mb-0">خطوط الطوارئ والإنقاذ العاجل</h1>
        </div>
        <p className="mb-0 fs-5 text-dark">
          إذا كانت حالة المريض مهددة للحياة بشكل فوري، يرجى الاتصال الفوري بالإسعاف على الرقم{" "}
          <strong className="fs-3 text-danger">123</strong>
        </p>
      </div>

      {/* Emergency Hotlines Grid */}
      <h2 className="bl-h2 mb-4">أرقام الطوارئ الحيوية بالمنيا</h2>
      <div className="row g-4 mb-5">
        {hotlines.map((item, idx) => (
          <div className="col-md-6 col-lg-3" key={idx}>
            <div className="bl-card p-4 h-100 text-center shadow-sm d-flex flex-column justify-content-between">
              <div>
                <span className={`badge ${item.bgClass} px-3 py-1 rounded-pill mb-3`}>
                  {item.badge}
                </span>
                <div className="bl-icon mx-auto mb-3" style={{ width: "56px", height: "56px" }}>
                  <i className={`bi ${item.icon} fs-4`} />
                </div>
                <h3 className="bl-h4">{item.title}</h3>
                <p className="bl-muted fs-sm mb-3">{item.desc}</p>
              </div>
              <div>
                <a
                  href={`tel:${item.number.replace(/-/g, "")}`}
                  className="btn btn-outline-danger w-100 fw-bold fs-5 py-2"
                >
                  <i className="bi bi-telephone-fill me-1 ms-1" />
                  {item.number}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Emergency Protocol Steps */}
      <div className="bl-card p-4 p-md-5 mb-5 shadow-sm">
        <h2 className="bl-h2 mb-4 text-center">بروتوكول التصرف السريع للحالات الحرجة</h2>
        <div className="row g-4">
          {guidelines.map((g, idx) => (
            <div className="col-md-6" key={idx}>
              <div className="d-flex gap-3 align-items-start p-3 bg-light rounded-3 h-100">
                <span
                  className="badge bg-danger rounded-circle d-flex align-items-center justify-content-center fs-5"
                  style={{ width: "42px", height: "42px", minWidth: "42px" }}
                >
                  {g.step}
                </span>
                <div>
                  <h3 className="bl-h4 mb-1">{g.title}</h3>
                  <p className="bl-muted mb-0 fs-sm leading-relaxed">{g.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search Quick Action */}
      <div className="text-center">
        <h3 className="bl-h3 mb-3">هل تبحث عن سرير عناية مركزة شاغر الآن؟</h3>
        <Link to="/search" className="btn bl-btn-primary btn-lg px-5">
          <i className="bi bi-search me-1 ms-1" /> الانتقال إلى محرك البحث عن الأسرّة
        </Link>
      </div>
    </div>
  );
}
