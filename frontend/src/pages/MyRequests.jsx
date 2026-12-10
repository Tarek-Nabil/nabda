// Nabda My Requests (Patient Booking History & Tracking) - Pure React JavaScript
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../context/PlatformContext";
import { getStoredRequests, saveStoredRequests, logPlatformActivity } from "../services/storage";
import { normalizeEgyptPhone } from "../utils/helpers";

export function MyRequests() {
  const { hospitals } = usePlatform();
  const [requests, setRequests] = useState([]);
  const [searchPhone, setSearchPhone] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [cancelledRef, setCancelledRef] = useState(null);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = () => {
    const all = getStoredRequests();
    setRequests(all);
  };

  const handleCancelRequest = (ref) => {
    if (!window.confirm(`هل أنت متأكد من إلغاء طلب الحجز #${ref}؟`)) return;
    const all = getStoredRequests();
    const target = all.find((r) => r.ref === ref);
    if (target) {
      target.status = "rejected";
      target.rejectReason = "تم الإلغاء بواسطة المريض/المرافق";
      saveStoredRequests(all);
      logPlatformActivity(`إلغاء طلب الحجز #${ref} بواسطة المريض`, "request");
      loadRequests();
      setCancelledRef(ref);
      setTimeout(() => setCancelledRef(null), 5000);
    }
  };

  const filtered = requests.filter((r) => {
    if (filterStatus !== "all" && r.status !== filterStatus) return false;
    if (searchPhone.trim()) {
      const q = normalizeEgyptPhone(searchPhone) || searchPhone.trim();
      const rPhone = normalizeEgyptPhone(r.phone) || r.phone;
      return rPhone.includes(q) || (r.ref && r.ref.toLowerCase().includes(searchPhone.toLowerCase()));
    }
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return <span className="badge bg-success px-3 py-1">تمت الموافقة وتخصيص سرير</span>;
      case "arrived":
        return <span className="badge bg-info text-white px-3 py-1">وصل للمستشفى</span>;
      case "admitted":
        return <span className="badge bg-primary px-3 py-1">تم التسكين بالسرير</span>;
      case "pending":
        return <span className="badge bg-warning text-dark px-3 py-1">قيد المراجعة والاستقبال</span>;
      case "rejected":
        return <span className="badge bg-danger px-3 py-1">معتذر عنه / ملغي</span>;
      default:
        return <span className="badge bg-secondary px-3 py-1">{status}</span>;
    }
  };

  return (
    <div className="container py-5" dir="rtl">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="bl-h1 bl-h1-sm mb-1">طلبات الحجز الخاصة بي</h1>
          <p className="bl-muted mb-0">متابعة حالة طلبات الأسرة ومراجعة المستشفيات لجميع الطلبات السابقة</p>
        </div>
        <Link to="/search" className="btn bl-btn-primary">
          <i className="bi bi-plus-lg me-1 ms-1" /> طلب حجز جديد
        </Link>
      </div>

      {cancelledRef && (
        <div className="alert alert-info alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-info-circle-fill me-2 ms-1" />
          تم إلغاء طلب الحجز برقم <strong>#{cancelledRef}</strong> بنجاح.
        </div>
      )}

      {/* Filter Bar */}
      <div className="bl-card p-3 mb-4 shadow-sm">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted" />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="ابحث برقم الهاتف أو الكود المرجعي (مثال: NB-9281)..."
                value={searchPhone}
                onChange={(e) => setSearchPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 d-flex gap-2 justify-content-md-end">
            <button
              className={`btn btn-sm ${filterStatus === "all" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterStatus("all")}
            >
              الكل ({requests.length})
            </button>
            <button
              className={`btn btn-sm ${filterStatus === "pending" ? "btn-warning text-dark" : "btn-outline-warning text-dark"}`}
              onClick={() => setFilterStatus("pending")}
            >
              قيد المراجعة ({requests.filter((r) => r.status === "pending").length})
            </button>
            <button
              className={`btn btn-sm ${filterStatus === "approved" ? "btn-success" : "btn-outline-success"}`}
              onClick={() => setFilterStatus("approved")}
            >
              مقبولة ({requests.filter((r) => r.status === "approved").length})
            </button>
          </div>
        </div>
      </div>

      {/* Requests Table / Cards */}
      {filtered.length === 0 ? (
        <div className="bl-card p-5 text-center shadow-sm">
          <i className="bi bi-inbox fs-1 text-muted d-block mb-3" />
          <h3 className="bl-h3">لا توجد طلبات حجز مطابقة</h3>
          <p className="bl-muted mb-4">
            لم يتم العثور على أي طلبات مسجلة بهذا الرقم أو معايير البحث المحددة.
          </p>
          <Link to="/search" className="btn bl-btn-primary px-4">
            تصفح الأسرّة والتقديم الآن
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {filtered.map((req) => {
            const hospital = hospitals.find((h) => h.id === req.hospitalId);
            return (
              <div className="col-lg-6" key={req.ref}>
                <div className="bl-card p-4 h-100 shadow-sm d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-3">
                      <div>
                        <span className="badge bg-light text-dark border px-2 py-1 fs-6 font-monospace">
                          #{req.ref}
                        </span>
                        <h3 className="bl-h3 mt-2 mb-1">{req.patientName}</h3>
                        <div className="bl-muted fs-sm">
                          <i className="bi bi-hospital me-1 ms-1" />
                          {hospital?.name || req.hospitalName || "مستشفى بالمنيا"}
                        </div>
                      </div>
                      <div>{getStatusBadge(req.status)}</div>
                    </div>

                    <div className="row g-2 py-2 mb-3 bg-light rounded-3 px-2 fs-sm">
                      <div className="col-6">
                        <span className="text-muted">نوع السرير: </span>
                        <strong>{req.bedType}</strong>
                      </div>
                      <div className="col-6">
                        <span className="text-muted">الهاتف: </span>
                        <strong dir="ltr">{req.phone}</strong>
                      </div>
                      <div className="col-6">
                        <span className="text-muted">وقت التقديم: </span>
                        <span>{req.timeAgo || req.createdAt?.substring(11, 16) || "مؤخراً"}</span>
                      </div>
                      <div className="col-6">
                        <span className="text-muted">المنطقة: </span>
                        <span>{hospital?.area || "المنيا"}</span>
                      </div>
                    </div>

                    {req.status === "rejected" && req.rejectReason && (
                      <div className="alert alert-danger py-2 px-3 fs-xs mb-3">
                        <i className="bi bi-x-circle me-1 ms-1" />
                        <strong>سبب الاعتذار: </strong> {req.rejectReason}
                      </div>
                    )}

                    {req.status === "approved" && (
                      <div className="alert alert-success py-2 px-3 fs-xs mb-3">
                        <i className="bi bi-check-circle me-1 ms-1" />
                        تم تخصيص السرير بنجاح. يرجى التوجه فوراً لقسم الطوارئ مع إبراز الكود #{req.ref}.
                      </div>
                    )}
                  </div>

                  <div className="d-flex gap-2 pt-2 border-top">
                    <Link to={`/request/${req.ref}`} className="btn btn-outline-primary btn-sm flex-grow-1">
                      <i className="bi bi-geo-alt me-1 ms-1" /> تتبع تفاصيل الطلب
                    </Link>
                    {req.status === "pending" && (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleCancelRequest(req.ref)}
                      >
                        إلغاء الطلب
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
