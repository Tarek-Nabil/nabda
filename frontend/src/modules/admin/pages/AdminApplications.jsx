// Nabda Super Admin - Hospital Applications Review
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";

export function AdminApplications() {
  const { applications, approveApplication, rejectApplication } = usePlatform();
  const [filter, setFilter] = useState("all");
  const [rejectModalApp, setRejectModalApp] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const filtered = applications.filter((app) => {
    if (filter === "all") return true;
    return app.status === filter;
  });

  const handleConfirmReject = () => {
    if (rejectModalApp) {
      rejectApplication(rejectModalApp.id, rejectReason);
      setRejectModalApp(null);
      setRejectReason("");
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">طلبات انضمام المستشفيات</h2>
          <p className="text-muted small mb-0">
            مراجعة واعتماد طلبات الصروح الطبية الراغبة في الربط مع منصة نبضة
          </p>
        </div>

        {/* Status Filter */}
        <div className="btn-group shadow-sm">
          <button
            className={`btn btn-sm ${filter === "all" ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setFilter("all")}
          >
            الكل ({applications.length})
          </button>
          <button
            className={`btn btn-sm ${filter === "pending" ? "btn-warning" : "btn-outline-secondary"}`}
            onClick={() => setFilter("pending")}
          >
            قيد المراجعة ({applications.filter((a) => a.status === "pending").length})
          </button>
          <button
            className={`btn btn-sm ${filter === "approved" ? "btn-success" : "btn-outline-secondary"}`}
            onClick={() => setFilter("approved")}
          >
            المعتمدة
          </button>
          <button
            className={`btn btn-sm ${filter === "rejected" ? "btn-danger" : "btn-outline-secondary"}`}
            onClick={() => setFilter("rejected")}
          >
            المرفوضة
          </button>
        </div>
      </div>

      <div className="row g-3">
        {filtered.length === 0 ? (
          <div className="col-12 text-center py-5">
            <div className="nb-card p-5 max-w-md mx-auto">
              <i className="bi bi-inbox fs-1 text-muted d-block mb-3" />
              <h5 className="fw-bold">لا توجد طلبات في هذا التصنيف</h5>
            </div>
          </div>
        ) : (
          filtered.map((app) => (
            <div key={app.id} className="col-12 col-lg-6">
              <div className="nb-card shadow-sm h-100 d-flex flex-column">
                <div className="nb-card-header d-flex justify-content-between align-items-center">
                  <div>
                    <h5 className="fw-bold mb-0 text-dark">{app.hospitalName}</h5>
                    <small className="text-muted">{app.hospitalNameEn || app.type}</small>
                  </div>
                  {app.status === "pending" ? (
                    <span className="badge bg-warning text-dark">قيد المراجعة</span>
                  ) : app.status === "approved" ? (
                    <span className="badge bg-success">معتمد ومضاف</span>
                  ) : (
                    <span className="badge bg-danger">مرفوض</span>
                  )}
                </div>

                <div className="nb-card-body flex-grow-1">
                  <div className="row g-2 mb-3 small">
                    <div className="col-6">
                      <span className="text-muted d-block">المركز / النطاق:</span>
                      <strong className="text-dark">{app.area} — {app.governorate}</strong>
                    </div>
                    <div className="col-6">
                      <span className="text-muted d-block">طبيعة المنشأة:</span>
                      <strong className="text-dark">{app.type}</strong>
                    </div>
                    <div className="col-6">
                      <span className="text-muted d-block">مسؤول التواصل:</span>
                      <strong className="text-dark">{app.contactPerson}</strong>
                    </div>
                    <div className="col-6">
                      <span className="text-muted d-block">الهاتف:</span>
                      <strong className="text-dark" dir="ltr">{app.contactPhone || app.phone}</strong>
                    </div>
                  </div>

                  <div className="p-3 bg-light rounded-3 small mb-3">
                    <span className="text-muted d-block mb-1 fw-bold">تفاصيل الطلب:</span>
                    <p className="mb-0 text-secondary">{app.notes}</p>
                    {app.rejectReason && (
                      <div className="mt-2 text-danger">
                        <strong>سبب الاعتذار:</strong> {app.rejectReason}
                      </div>
                    )}
                  </div>

                  <div className="d-flex justify-content-between align-items-center text-muted fs-xs">
                    <span>
                      <i className="bi bi-clock me-1" />
                      تاريخ التقديم: {app.submittedAt}
                    </span>
                    <span>
                      <i className="bi bi-heart-pulse me-1" />
                      الأسرّة المستهدفة: {app.requestedBedsCount || 10}
                    </span>
                  </div>
                </div>

                {app.status === "pending" && (
                  <div className="p-3 border-top bg-light-subtle d-flex justify-content-end gap-2">
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setRejectModalApp(app)}
                    >
                      <i className="bi bi-x-circle me-1" />
                      اعتذار
                    </button>
                    <button
                      className="btn btn-sm btn-success px-3 fw-bold"
                      onClick={() => approveApplication(app.id)}
                    >
                      <i className="bi bi-check-circle me-1" />
                      اعتماد وإضافة للصروح
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Reject Modal */}
      {rejectModalApp && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">الاعتذار عن طلب انضمام المستشفى</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRejectModalApp(null)}
                />
              </div>
              <div className="modal-body p-4">
                <p className="text-muted small mb-3">
                  أنت على وشك رفض طلب <strong>{rejectModalApp.hospitalName}</strong>. يرجى ذكر سبب الاعتذار لتسجيله في السجل.
                </p>
                <div className="mb-3">
                  <label className="form-label small fw-bold">سبب الاعتذار</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="مثال: عدم اكتمال التراخيص الطبية أو عدم مطابقة اشتراطات الرعاية الحرجة..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setRejectModalApp(null)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  className="btn btn-danger px-4 fw-bold"
                  onClick={handleConfirmReject}
                >
                  تأكيد الرفض
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
