// Nabda Booking Page (React JavaScript Only)
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate, Link } from "react-router-dom";
import { DemoBadge } from "../components/common/CommonBits";
import { BED_TYPES, UNKNOWN_BED_TYPE } from "../utils/constants";
import { normalizeEgyptPhone, bedTypeLabel } from "../utils/helpers";
import { apiService } from "../services/api";
import { useNabda } from "../context/NabdaContext";
import { subscribeDataChange } from "../services/storage";

export function Booking() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshRequests } = useNabda();

  const [hospitals, setHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(id || "");
  const [selectedHospitalObj, setSelectedHospitalObj] = useState(null);
  const [selectedType, setSelectedType] = useState(searchParams.get("type") || "icu");
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [availableCount, setAvailableCount] = useState(1);

  const loadHospitalsAndBeds = () => {
    apiService
      .getHospitals(true) // Get all to know if the requested one is inactive
      .then((all) => {
        const activeList = all.filter((h) => h.status === "active");
        setHospitals(activeList);

        const currentId = selectedHospital || id || (activeList[0] ? activeList[0].id : "");
        if (!selectedHospital && currentId) {
          setSelectedHospital(currentId);
        }

        const matchObj = all.find((h) => h.id === currentId);
        setSelectedHospitalObj(matchObj || null);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadHospitalsAndBeds();

    const unsubscribe = subscribeDataChange(() => {
      loadHospitalsAndBeds();
    });

    return unsubscribe;
  }, [id]);

  useEffect(() => {
    if (!selectedHospital) return;

    apiService.getHospitalDetails(selectedHospital).then((data) => {
      setSelectedHospitalObj(data);
      const isUnknownType = selectedType === "unknown" || selectedType === "all";
      const avail = data.beds?.filter(
        (b) => (isUnknownType || b.type === selectedType) && b.status === "available"
      ).length;
      setAvailableCount(avail ?? 0);
    });
  }, [selectedHospital, selectedType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    if (patientName.trim().length < 3) {
      newErrors.name = "من فضلك اكتب اسم المريض بالكامل (3 أحرف على الأقل).";
    }

    const normalized = normalizeEgyptPhone(phone);
    if (!normalized) {
      newErrors.phone = "من فضلك أدخل رقم هاتف مصري صحيح (مثال: 01012345678 أو +201012345678).";
    }

    if (!selectedHospital) {
      newErrors.hospital = "من فضلك اختر المستشفى.";
    } else if (selectedHospitalObj?.status === "inactive") {
      newErrors.hospital = "هذا الصرح الطبي معطل حالياً من قِبل إدارة المنصة ولا يستقبل طلبات حجز جديدة.";
    } else if (selectedHospitalObj?.unverified === true) {
      newErrors.hospital = "عفواً، بيانات توفر الأسرة في هذا الصرح الطبي غير مؤكدة حالياً (Unverified) ولا يمكن تقديم طلب حجز قبل التحقق من الكادر الطبي.";
    }

    if (availableCount === 0) {
      newErrors.bedType = "لا توجد أسرة شاغرة متاحة من هذا النوع في هذه المستشفى حالياً.";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await apiService.createRequest({
        hospitalId: selectedHospital,
        bedType: selectedType,
        patientName: patientName.trim(),
        phone: normalized,
        notes: notes.trim(),
      });

      await refreshRequests();

      const hospitalObj = hospitals.find((h) => h.id === selectedHospital);
      const simulatedSms = `تم استلام طلبك برقم ${result.ref} في ${hospitalObj?.name || "المستشفى"}. طلبك قيد مراجعة طاقم الطوارئ.`;

      navigate(
        `/request/${result.ref}?new=true&sms=${encodeURIComponent(simulatedSms)}`
      );
    } catch (err) {
      setErrors({
        form: err.message || "فشل إرسال الطلب، برجاء المحاولة مرة أخرى.",
        existingRef: err.existingRef || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <Link to="/results" className="bl-back text-decoration-none">
            <i className="bi bi-arrow-right" /> العودة إلى النتائج
          </Link>

          <form className="bl-card p-4 p-md-5 mt-3" onSubmit={handleSubmit} noValidate>
            <div className="d-flex justify-content-between align-items-center mb-2 gap-2 flex-wrap">
              <h1 className="bl-h2 mb-0">طلب حجز سرير</h1>
              <DemoBadge />
            </div>
            <p className="bl-muted small">
              نطلب أقل قدر ممكن من البيانات. لا نطلب الرقم القومي أو التاريخ المرضي لسرعة الخدمة.
            </p>

            {errors.form && (
              <div className="alert alert-danger py-3 px-3 small mb-3">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-octagon-fill text-danger fs-5" />
                  <div>{errors.form}</div>
                </div>
                {errors.existingRef && (
                  <div className="mt-2 pt-2 border-top border-danger-subtle d-flex align-items-center gap-2">
                    <Link
                      to={`/request/${errors.existingRef}`}
                      className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1 shadow-sm"
                    >
                      <i className="bi bi-search" />
                      <span>تتبع الطلب القائم #{errors.existingRef}</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {selectedHospitalObj?.status === "inactive" && (
              <div className="alert alert-warning py-3 small mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill fs-5 text-warning" />
                <div>
                  <strong>تنبيه:</strong> هذا الصرح الطبي معطل حالياً من قِبل إدارة المنصة ولا يستقبل طلبات حجز جديدة.
                </div>
              </div>
            )}

            {/* Name */}
            <div className="mb-3">
              <label className="form-label bl-label" htmlFor="patientName">
                اسم المريض بالكامل
              </label>
              <input
                type="text"
                className={`form-control form-control-lg ${errors.name ? "is-invalid" : ""}`}
                id="patientName"
                maxLength={100}
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="الاسم الثلاثي أو الرباعي"
                required
              />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>

            {/* Phone */}
            <div className="mb-3">
              <label className="form-label bl-label" htmlFor="phone">
                رقم هاتف الشخص المسؤول عن الحجز
              </label>
              <input
                type="tel"
                dir="ltr"
                className={`form-control form-control-lg text-end ${errors.phone ? "is-invalid" : ""}`}
                id="phone"
                maxLength={20}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20 10 1234 5678"
                required
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>

            {/* Hospital */}
            <div className="mb-3">
              <label className="form-label bl-label" htmlFor="hospitalSelect">
                المستشفى المختارة
              </label>
              <select
                id="hospitalSelect"
                className={`form-select form-select-lg ${errors.hospital ? "is-invalid" : ""}`}
                value={selectedHospital}
                onChange={(e) => setSelectedHospital(e.target.value)}
              >
                {hospitals.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.area})
                  </option>
                ))}
              </select>
              {errors.hospital && <div className="invalid-feedback">{errors.hospital}</div>}
            </div>

            {/* Bed Type */}
            <div className="mb-3">
              <label className="form-label bl-label" htmlFor="bedTypeSelect">
                نوع السرير المطلوب
              </label>
              <select
                id="bedTypeSelect"
                className={`form-select form-select-lg ${errors.bedType ? "is-invalid" : ""}`}
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                {BED_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
                <option value={UNKNOWN_BED_TYPE.id}>
                  {UNKNOWN_BED_TYPE.label} ({UNKNOWN_BED_TYPE.subLabel})
                </option>
              </select>
              {errors.bedType && <div className="invalid-feedback">{errors.bedType}</div>}
              {selectedType === UNKNOWN_BED_TYPE.id && (
                <div className="form-text text-primary fw-semibold mt-1">
                  <i className="bi bi-info-circle me-1" />
                  سيقوم طاقم الاستقبال والطوارئ بتقييم الحالة وتخصيص السرير الأنسب عند المراجعة.
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="mb-3">
              <label className="form-label bl-label" htmlFor="notes">
                ملاحظات إضافية (اختياري — بدون بيانات طبية حساسة)
              </label>
              <textarea
                id="notes"
                className="form-control"
                rows={3}
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: الوصول المتوقع خلال نصف ساعة"
              />
            </div>

            {availableCount === 0 && (
              <div className="bl-full-note small mb-3">
                <i className="bi bi-x-circle" /> هذا النوع من الأسرة مكتمل حالياً في هذه المستشفى. يرجى اختيار مستشفى آخر.
              </div>
            )}

            <div className="bl-info small mb-4">
              <i className="bi bi-info-circle-fill" /> سيكون الطلب في انتظار تأكيد المستشفى، ولا يعني حجزًا نهائيًا قبل مراجعة واستقبال الطوارئ.
            </div>

            <button
              type="submit"
              className="btn bl-btn-primary btn-lg w-100 py-3"
              disabled={submitting || availableCount === 0 || selectedHospitalObj?.status === "inactive"}
            >
              {submitting
                ? "جاري إرسال الطلب..."
                : selectedHospitalObj?.status === "inactive"
                ? "المستشفى معطل حالياً"
                : "إرسال الطلب"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
