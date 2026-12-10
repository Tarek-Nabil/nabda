// Nabda Hospital Dashboard (React JavaScript Only)
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DemoBadge } from "../components/common/CommonBits";
import { INITIAL_HOSPITALS, BED_TYPES } from "../utils/constants";
import { bedTypeLabel, maskPhone } from "../utils/helpers";
import { apiService } from "../services/api";
import { subscribeToHospital } from "../services/socket";

export function Dashboard() {
  const [hospitals, setHospitals] = useState(INITIAL_HOSPITALS);
  const [selectedHospitalId, setSelectedHospitalId] = useState(INITIAL_HOSPITALS[0].id);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Add Bed Modal State
  const [showAddBed, setShowAddBed] = useState(false);
  const [newBedNumber, setNewBedNumber] = useState("");
  const [newBedType, setNewBedType] = useState("icu");
  const [newBedOxygen, setNewBedOxygen] = useState(true);
  const [newBedVentilator, setNewBedVentilator] = useState(false);

  const loadData = async (hid) => {
    try {
      const data = await apiService.getDashboardData(hid);
      setDashboardData(data);
    } catch (err) {
      console.error("Dashboard data load failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiService.getHospitals().then(setHospitals).catch(() => {});
  }, []);

  useEffect(() => {
    loadData(selectedHospitalId);

    const unsubscribe = subscribeToHospital(selectedHospitalId, (event) => {
      console.log("⚡ Real-time event received:", event);
      loadData(selectedHospitalId);
      if (event.type === "NEW_REQUEST") {
        setToast({
          ok: true,
          text: `🔔 وصل طلب حجز جديد لمريض: ${event.data?.patientName || ""}`,
        });
      }
    });

    return () => unsubscribe();
  }, [selectedHospitalId]);

  const handleApprove = async (ref) => {
    try {
      await apiService.approveRequest(ref);
      setToast({
        ok: true,
        text: `تمت الموافقة على الطلب #${ref} وتخصيص سرير شاغر للمريض.`,
        sms: `تمت الموافقة على طلبك ${ref} في ${dashboardData?.hospital?.name}. يرجى التوجه للاستقبال.`,
      });
      loadData(selectedHospitalId);
    } catch (err) {
      setToast({
        ok: false,
        text: err.message || "فشلت الموافقة على الطلب لعدم توفر سرير شاغر.",
      });
    }
  };

  const handleReject = async (ref) => {
    try {
      await apiService.rejectRequest(ref);
      setToast({
        ok: true,
        text: `تم الاعتذار عن الطلب #${ref}.`,
        sms: `نعتذر عن عدم إمكانية استقبال طلبك ${ref} لعدم توفر سرير مناسب حالياً.`,
      });
      loadData(selectedHospitalId);
    } catch (err) {
      setToast({ ok: false, text: err.message });
    }
  };

  const handleBedStatusChange = async (bedId, newStatus) => {
    try {
      await apiService.updateBedStatus(bedId, newStatus);
      loadData(selectedHospitalId);
    } catch (err) {
      console.error("Failed to change bed status:", err);
    }
  };

  const handleCreateBed = async (e) => {
    e.preventDefault();
    if (!newBedNumber.trim()) return;

    try {
      await apiService.addBed(selectedHospitalId, {
        number: newBedNumber.trim(),
        type: newBedType,
        oxygen: newBedOxygen,
        ventilator: newBedVentilator,
        status: "available",
      });
      setShowAddBed(false);
      setNewBedNumber("");
      setToast({ ok: true, text: `تمت إضافة السرير ${newBedNumber} بنجاح.` });
      loadData(selectedHospitalId);
    } catch (err) {
      alert("فشل إضافة السرير");
    }
  };

  const handleResetData = async () => {
    if (window.confirm("هل تريد بالتأكيد إعادة ضبط البيانات الافتراضية للأسرة والمراجعات؟")) {
      await apiService.resetData();
      setToast({ ok: true, text: "تمت إعادة ضبط البيانات الافتراضية بنجاح." });
      loadData(selectedHospitalId);
    }
  };

  if (loading || !dashboardData) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-2">جاري فتح لوحة التحكم...</p>
      </div>
    );
  }

  const { kpis, beds = [], requests = [] } = dashboardData;

  const kpiCards = [
    { title: "إجمالي الأسرة", val: kpis.totalBeds, icon: "bi-grid-3x3-gap", cls: "" },
    { title: "الأسرة المتاحة", val: kpis.availableBeds, icon: "bi-check-circle", cls: "kpi-ok" },
    { title: "الأسرة المشغولة", val: kpis.occupiedBeds, icon: "bi-person-fill", cls: "kpi-full" },
    { title: "الأسرة المحجوزة", val: kpis.reservedBeds, icon: "bi-bookmark-check", cls: "kpi-info" },
    { title: "طلبات الحجز الجديدة", val: kpis.pendingRequests, icon: "bi-bell", cls: "" },
    { title: "متوسط التقييم", val: kpis.avgRating > 0 ? `${kpis.avgRating} ⭐` : "—", icon: "bi-star-fill", cls: "kpi-warn" },
  ];

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap align-items-center gap-3 mb-2">
        <h1 className="bl-h1 bl-h1-sm mb-0">لوحة تحكم المستشفى — Demo</h1>
        <DemoBadge />
      </div>
      <p className="bl-muted">
        نظام إدارة ومتابعة لحظي مخصص للمستشفيات للتحكم في الأسرة والموافقة على طلبات الحجز الفورية.
      </p>

      {/* Hospital Switcher & Action Toolbar */}
      <div className="bl-card p-3 mb-4 d-flex flex-wrap gap-3 align-items-center">
        <label className="bl-label mb-0" htmlFor="hospitalSelect">
          المستشفى:
        </label>
        <select
          id="hospitalSelect"
          className="form-select w-auto"
          value={selectedHospitalId}
          onChange={(e) => setSelectedHospitalId(e.target.value)}
        >
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name} ({h.area})
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn bl-btn-primary btn-sm"
          onClick={() => setShowAddBed(true)}
        >
          <i className="bi bi-plus-lg me-1" /> إضافة سرير جديد
        </button>

        <button
          type="button"
          className="btn bl-btn-outline btn-sm ms-auto"
          onClick={handleResetData}
        >
          <i className="bi bi-arrow-counterclockwise" /> إعادة ضبط البيانات
        </button>
      </div>

      {/* Toast Alert */}
      {toast && (
        <div className={`bl-toast ${toast.ok ? "ok" : "err"} mb-4`} role="status">
          <div className="d-flex justify-content-between gap-2 align-items-center">
            <strong>{toast.text}</strong>
            <button
              type="button"
              className="btn-close"
              aria-label="إغلاق"
              onClick={() => setToast(null)}
            />
          </div>
          {toast.sms && (
            <div className="small mt-2">
              <i className="bi bi-chat-dots" /> محاكاة رسالة SMS للمريض: {toast.sms}
            </div>
          )}
        </div>
      )}

      {/* KPI Cards */}
      <div className="row g-3 mb-5">
        {kpiCards.map((k) => (
          <div className="col-6 col-md-4 col-xl-2" key={k.title}>
            <div className={`bl-card bl-kpi p-3 h-100 ${k.cls}`}>
              <i className={`bi ${k.icon}`} />
              <div className="bl-kpi-num">{k.val}</div>
              <div className="small bl-muted">{k.title}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Requests Management */}
      <h2 className="bl-h2">طلبات الحجز الواردة ({requests.length})</h2>
      <div className="bl-card mb-5 overflow-hidden">
        {requests.length === 0 ? (
          <div className="p-4 text-center bl-muted">
            لا توجد طلبات لهذه المستشفى بعد. يمكنك إرسال طلب تجريبي من صفحة البحث لمشاهدة تفاعل لوحة التحكم.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table bl-table align-middle mb-0">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>اسم المريض</th>
                  <th>نوع السرير</th>
                  <th>رقم التواصل</th>
                  <th>الحالة</th>
                  <th>إجراءات الإدارة</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.ref}>
                    <td>
                      <Link to={`/request/${r.ref}`} className="fw-bold text-decoration-none">
                        #{r.ref}
                      </Link>
                    </td>
                    <td>
                      <strong>{r.patientName}</strong>
                    </td>
                    <td>{bedTypeLabel(r.bedType)}</td>
                    <td dir="ltr" className="text-end">
                      {maskPhone(r.phone)}
                    </td>
                    <td>
                      <span
                        className={`bl-badge ${
                          r.status === "approved"
                            ? "bl-badge-ok"
                            : r.status === "rejected"
                            ? "bl-badge-full"
                            : "bl-badge-neutral"
                        }`}
                      >
                        {r.status === "approved"
                          ? "تمت الموافقة"
                          : r.status === "rejected"
                          ? "تم الرفض"
                          : "في انتظار التأكيد"}
                      </span>
                    </td>
                    <td>
                      {r.status === "pending" ? (
                        <div className="d-flex gap-1">
                          <button
                            type="button"
                            className="btn bl-btn-primary btn-sm px-2"
                            onClick={() => handleApprove(r.ref)}
                          >
                            <i className="bi bi-check-lg" /> موافقة
                          </button>
                          <button
                            type="button"
                            className="btn bl-btn-danger btn-sm px-2"
                            onClick={() => handleReject(r.ref)}
                          >
                            <i className="bi bi-x-lg" /> اعتذار
                          </button>
                        </div>
                      ) : (
                        <span className="small text-muted">مكتمل</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bed Inventory Management */}
      <h2 className="bl-h2">إدارة مخزون الأسرة وتحديث الحالة اللحظية</h2>
      <div className="bl-card mb-5 overflow-hidden">
        <div className="table-responsive">
          <table className="table bl-table align-middle mb-0">
            <thead>
              <tr>
                <th>رقم السرير</th>
                <th>نوع السرير</th>
                <th>الأكسجين</th>
                <th>التنفس الصناعي</th>
                <th>تعديل الحالة فورياً</th>
                <th>آخر تحديث</th>
              </tr>
            </thead>
            <tbody>
              {beds.map((b) => (
                <tr key={b.id || b.number}>
                  <td>
                    <strong>{b.number}</strong>
                  </td>
                  <td>{bedTypeLabel(b.type)}</td>
                  <td>
                    <span className={b.oxygen ? "bl-eq-yes" : "bl-eq-no"}>
                      <i className={`bi ${b.oxygen ? "bi-check2" : "bi-x"}`} /> أكسجين
                    </span>
                  </td>
                  <td>
                    <span className={b.ventilator ? "bl-eq-yes" : "bl-eq-no"}>
                      <i className={`bi ${b.ventilator ? "bi-check2" : "bi-x"}`} /> تنفس صناعي
                    </span>
                  </td>
                  <td>
                    <select
                      className="form-select form-select-sm w-auto"
                      value={b.status}
                      onChange={(e) => handleBedStatusChange(b.id, e.target.value)}
                    >
                      <option value="available">متاح</option>
                      <option value="cleaning">قيد التنظيف</option>
                      <option value="reserved">محجوز</option>
                      <option value="occupied">مشغول</option>
                    </select>
                  </td>
                  <td className="small text-muted">
                    {b.updatedAt ? new Date(b.updatedAt).toLocaleTimeString("ar-EG") : "مستقر"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Bed Modal */}
      {showAddBed && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">إضافة سرير طبي جديد</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddBed(false)}
                />
              </div>
              <form onSubmit={handleCreateBed}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">رقم / كود السرير:</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newBedNumber}
                      onChange={(e) => setNewBedNumber(e.target.value)}
                      placeholder="مثال: ICU-10 أو W-08"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">نوع السرير:</label>
                    <select
                      className="form-select"
                      value={newBedType}
                      onChange={(e) => setNewBedType(e.target.value)}
                    >
                      {BED_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <div className="form-check mb-2">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="newOx"
                        checked={newBedOxygen}
                        onChange={(e) => setNewBedOxygen(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="newOx">
                        مزود بمخرج أكسجين
                      </label>
                    </div>
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="newVent"
                        checked={newBedVentilator}
                        onChange={(e) => setNewBedVentilator(e.target.checked)}
                      />
                      <label className="form-check-label" htmlFor="newVent">
                        مزود بجهاز تنفس صناعي
                      </label>
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowAddBed(false)}
                  >
                    إلغاء
                  </button>
                  <button type="submit" className="btn bl-btn-primary">
                    حفظ وإضافة السرير
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
