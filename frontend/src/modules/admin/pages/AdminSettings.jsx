// Nabda Super Admin - Platform Settings
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";

export function AdminSettings() {
  const { settings, updateSettings, resetAllPlatformData } = usePlatform();

  const [governorateName, setGovernorateName] = useState(settings.governorateName);
  const [emergencyHotline, setEmergencyHotline] = useState(settings.emergencyHotline);
  const [autoHoldTtlMinutes, setAutoHoldTtlMinutes] = useState(settings.autoHoldTtlMinutes);
  const [smsAlertsEnabled, setSmsAlertsEnabled] = useState(settings.smsAlertsEnabled);
  const [requireParamedicConfirmation, setRequireParamedicConfirmation] = useState(
    settings.requireParamedicConfirmation
  );
  const [maintenanceMode, setMaintenanceMode] = useState(settings.maintenanceMode);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings({
      governorateName,
      emergencyHotline,
      autoHoldTtlMinutes: Number(autoHoldTtlMinutes),
      smsAlertsEnabled,
      requireParamedicConfirmation,
      maintenanceMode,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleResetData = () => {
    if (window.confirm("تنبيه: هل أنت متأكد من إعادة ضبط كافة بيانات المنظومة والطلبات إلى الحالة الأولية؟")) {
      resetAllPlatformData();
      window.location.reload();
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">إعدادات المنظومة العامة</h2>
          <p className="text-muted small mb-0">
            تخصيص سياسات الرعاية الحرجة، مهل الحجز، وأرقام الطوارئ في محافظة المنيا
          </p>
        </div>
      </div>

      {savedSuccess && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-check-circle-fill" />
          <span>تم حفظ إعدادات المنظومة بنجاح!</span>
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <form onSubmit={handleSubmit} className="nb-card shadow-sm p-4 p-md-5">
            <h5 className="fw-bold mb-3 pb-2 border-bottom">السياسات التشغيلية والطبية</h5>

            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label className="form-label fw-bold small">المحافظة المركزية للخدمة</label>
                <input
                  type="text"
                  className="form-control"
                  value={governorateName}
                  onChange={(e) => setGovernorateName(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">رقم طوارئ الإسعاف الرسمي</label>
                <input
                  type="text"
                  className="form-control"
                  value={emergencyHotline}
                  onChange={(e) => setEmergencyHotline(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">
                  مهلة الحجز المؤقت التلقائي (بالدقائق)
                </label>
                <input
                  type="number"
                  className="form-control"
                  min="10"
                  max="120"
                  value={autoHoldTtlMinutes}
                  onChange={(e) => setAutoHoldTtlMinutes(e.target.value)}
                  required
                />
                <small className="text-muted fs-xs d-block mt-1">
                  (توصية التدقيق الطبي: 30 دقيقة للأسرّة الحرجة لتفادي هدر الطاقة الاستيعابية)
                </small>
              </div>

              <div className="col-md-6">
                <label className="form-label fw-bold small">طريقة المصادقة للمنظومة</label>
                <input
                  type="text"
                  className="form-control bg-light"
                  value="RBAC Multi-Role Prototype (Frontend Phase)"
                  disabled
                />
              </div>
            </div>

            <h5 className="fw-bold mb-3 pb-2 border-bottom">خيارات التنبيهات والأمان</h5>

            <div className="mb-3">
              <div className="form-check form-switch p-0 d-flex justify-content-between align-items-center">
                <div>
                  <label className="form-check-label fw-bold d-block">
                    اشتراط تأكيد الإسعاف للحالات الحرجة
                  </label>
                  <small className="text-muted">
                    يلزم الاتصال بالإسعاف (123) للتأكد من نقل المريض قبل تثبيت حجز سرير العناية.
                  </small>
                </div>
                <input
                  className="form-check-input ms-0"
                  type="checkbox"
                  style={{ width: "2.5em", height: "1.25em" }}
                  checked={requireParamedicConfirmation}
                  onChange={(e) => setRequireParamedicConfirmation(e.target.checked)}
                />
              </div>
            </div>

            <div className="mb-3">
              <div className="form-check form-switch p-0 d-flex justify-content-between align-items-center">
                <div>
                  <label className="form-check-label fw-bold d-block">
                    محاكاة إشعارات الرسائل القصيرة (SMS)
                  </label>
                  <small className="text-muted">
                    توليد نموذج الرسالة النصية تلقائياً للمريض ومرافقيه عند قبول الطلب.
                  </small>
                </div>
                <input
                  className="form-check-input ms-0"
                  type="checkbox"
                  style={{ width: "2.5em", height: "1.25em" }}
                  checked={smsAlertsEnabled}
                  onChange={(e) => setSmsAlertsEnabled(e.target.checked)}
                />
              </div>
            </div>

            <div className="mb-4">
              <div className="form-check form-switch p-0 d-flex justify-content-between align-items-center">
                <div>
                  <label className="form-check-label fw-bold d-block text-danger">
                    وضع الصيانة المؤقتة للمنصة
                  </label>
                  <small className="text-muted">
                    إيقاف استقبال طلبات الحجز العامة مؤقتاً عند إجراء تحديثات على قاعدة البيانات.
                  </small>
                </div>
                <input
                  className="form-check-input ms-0"
                  type="checkbox"
                  style={{ width: "2.5em", height: "1.25em" }}
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 pt-3 border-top">
              <button type="submit" className="btn btn-primary px-5 fw-bold shadow-sm">
                حفظ الإعدادات
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Prototype Reset & Audit */}
        <div className="col-12 col-lg-4">
          <div className="nb-card shadow-sm p-4 mb-4 border-danger-subtle">
            <h6 className="fw-bold text-danger mb-2">إعادة ضبط النموذج التجريبي</h6>
            <p className="text-muted small mb-3">
              يقوم هذا الإجراء بمسح التغييرات المحفوظة محلياً في متصفحك وإعادة شحن الـ 7 مستشفيات والـ 98 سريراً والحسابات الأصلية.
            </p>
            <button
              type="button"
              className="btn btn-outline-danger w-100 fw-bold"
              onClick={handleResetData}
            >
              <i className="bi bi-trash3 me-1" />
              إعادة ضبط كافة البيانات
            </button>
          </div>

          <div className="nb-card shadow-sm p-4">
            <h6 className="fw-bold mb-2">حالة بيئة التشغيل</h6>
            <ul className="list-unstyled small text-muted mb-0">
              <li className="mb-2 d-flex justify-content-between">
                <span>الواجهة الأمامية:</span>
                <strong className="text-success">React 18 (Vite)</strong>
              </li>
              <li className="mb-2 d-flex justify-content-between">
                <span>توجيه المسارات:</span>
                <strong className="text-dark">React Router DOM v6</strong>
              </li>
              <li className="mb-2 d-flex justify-content-between">
                <span>نمط التشغيل:</span>
                <strong className="text-primary">Multi-Role Decoupled</strong>
              </li>
              <li className="d-flex justify-content-between">
                <span>التخزين المؤقت:</span>
                <strong className="text-secondary">LocalStorage Reactive</strong>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
