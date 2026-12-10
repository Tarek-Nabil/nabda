// Nabda HowItWorks Page (React JavaScript Only)
import React from "react";
import { Link } from "react-router-dom";
import { EmergencyNote } from "../components/common/CommonBits";

export function HowItWorks() {
  const steps = [
    [
      "bi-geo-alt",
      "اختر المنطقة ونوع السرير",
      "حدد مكانك ونوع السرير (عناية مركزة، سرير طوارئ، سرير حضانة، إقامة عادية، عزل) والتجهيزات المطلوبة كالأكسجين والتنفس الصناعي.",
    ],
    [
      "bi-list-check",
      "قارن النتائج والتقييمات",
      "شاهد عدد الأسرة المتاحة والتجهيزات الطبية وحالة التوافر وتقييمات وتجارب المرضى السابقين لكل مستشفى.",
    ],
    [
      "bi-pencil-square",
      "أرسل طلب الحجز",
      "اكتب اسم المريض ورقم هاتف مصري فقط. لا حاجة لإنشاء حساب لتوفير الوقت الحرج.",
    ],
    [
      "bi-hourglass-split",
      "انتظر تأكيد المستشفى",
      "يظل الطلب في انتظار تأكيد المستشفى، ولا يعتبر حجزًا نهائيًا قبل مراجعة واستقبال الطوارئ بالمستشفى.",
    ],
  ];

  return (
    <div className="container py-5">
      <h1 className="bl-h1 bl-h1-sm mb-4">كيفية الاستخدام</h1>
      <EmergencyNote />

      <div className="row g-4">
        {steps.map(([icon, title, desc], index) => (
          <div className="col-md-6" key={title}>
            <div className="bl-card p-4 h-100 d-flex gap-3">
              <span className="bl-icon">
                <i className={`bi ${icon}`} />
              </span>
              <div>
                <div className="bl-step">الخطوة {index + 1}</div>
                <h2 className="bl-h3">{title}</h2>
                <p className="bl-muted mb-0">{desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bl-info mt-4">
        <i className="bi bi-info-circle-fill" /> هذا نموذج تجريبي لمنصة نبضة لمساعدة المرضى وذويهم في الوصول السريع للأسرة المجهزة بمحافظة المنيا.
      </div>

      <div className="text-center mt-5">
        <Link to="/search" className="btn bl-btn-primary btn-lg px-5">
          ابحث الآن
        </Link>
      </div>
    </div>
  );
}
