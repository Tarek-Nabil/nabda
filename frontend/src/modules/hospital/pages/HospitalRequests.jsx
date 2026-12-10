// Nabda Hospital Portal - Requests Management
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";
import { bedTypeLabel } from "../../../utils/helpers";

export function HospitalRequests() {
  const {
    activeHospital,
    activeHospitalRequests,
    activeHospitalBeds,
    approvePatientRequest,
    markPatientArrived,
    admitPatient,
    rejectPatientRequest,
  } = usePlatform();

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [rejectModalReq, setRejectModalReq] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [toastMessage, setToastMessage] = useState(null);

  const filtered = activeHospitalRequests.filter((r) => {
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    const matchSearch =
      r.ref.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.phone.includes(searchTerm);
    return matchStatus && matchSearch;
  });

  const handleApprove = (ref) => {
    try {
      const res = approvePatientRequest(ref);
      setToastMessage({
        type: "success",
        text: `تمت الموافقة بنجاح على الطلب #${ref} وتخصيص السرير ${res.allocatedBed?.number} للمريض (حجز مؤكد).`,
      });
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setToastMessage({
        type: "danger",
        text: err.message,
      });
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleArrive = (ref) => {
    try {
      markPatientArrived(ref);
      setToastMessage({
        type: "info",
        text: `تم تسجيل وصول المريض بالطلب #${ref} إلى قسم الاستقبال.`,
      });
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setToastMessage({
        type: "danger",
        text: err.message,
      });
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleAdmit = (ref) => {
    try {
      admitPatient(ref);
      setToastMessage({
        type: "success",
        text: `تم تسكين المريض بنجاح بالسرير المخصص بالطلب #${ref} وتحويل حالة السرير إلى "مشغول".`,
      });
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      setToastMessage({
        type: "danger",
        text: err.message,
      });
      setTimeout(() => setToastMessage(null), 5000);
    }
  };

  const handleConfirmReject = () => {
    if (rejectModalReq) {
      rejectPatientRequest(rejectModalReq.ref, rejectReason || "عفواً لا يتوفر سرير شاغر حالياً");
      setRejectModalReq(null);
      setRejectReason("");
      setToastMessage({
        type: "warning",
        text: `تم إرسال الاعتذار عن الطلب #${rejectModalReq.ref}.`,
      });
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">طلبات المرضى الواردة للمستشفى</h2>
          <p className="text-muted small mb-0">
            متابعة واعتماد طلبات حجز الأسرّة المحولة إلى {activeHospital?.name} ({activeHospitalRequests.length} طلب)
          </p>
        </div>

        {/* Filter Pills */}
        <div className="btn-group shadow-sm flex-wrap">
          <button
            className={`btn btn-sm ${statusFilter === "all" ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setStatusFilter("all")}
          >
            الكل ({activeHospitalRequests.length})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === "pending" ? "btn-warning" : "btn-outline-secondary"}`}
            onClick={() => setStatusFilter("pending")}
          >
            المعلقة ({activeHospitalRequests.filter((r) => r.status === "pending").length})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === "approved" ? "btn-success" : "btn-outline-secondary"}`}
            onClick={() => setStatusFilter("approved")}
          >
            المعتمدة ({activeHospitalRequests.filter((r) => r.status === "approved").length})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === "arrived" ? "btn-info text-white" : "btn-outline-secondary"}`}
            onClick={() => setStatusFilter("arrived")}
          >
            وصل للمستشفى ({activeHospitalRequests.filter((r) => r.status === "arrived").length})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === "admitted" ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setStatusFilter("admitted")}
          >
            تم التسكين ({activeHospitalRequests.filter((r) => r.status === "admitted").length})
          </button>
          <button
            className={`btn btn-sm ${statusFilter === "rejected" ? "btn-danger" : "btn-outline-secondary"}`}
            onClick={() => setStatusFilter("rejected")}
          >
            المرفوضة ({activeHospitalRequests.filter((r) => r.status === "rejected").length})
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className={`alert alert-${toastMessage.type} d-flex align-items-center gap-2 mb-4 shadow-sm`}>
          <i
            className={`bi ${
              toastMessage.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-triangle-fill"
            }`}
          />
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Search Input */}
      <div className="nb-card shadow-sm p-3 mb-4">
        <div className="input-group">
          <span className="input-group-text bg-white border-start-0 text-muted">
            <i className="bi bi-search" />
          </span>
          <input
            type="text"
            className="form-control border-end-0"
            placeholder="ابحث برقم الطلب (NBD-...) أو اسم المريض أو رقم الهاتف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Requests Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table">
            <thead>
              <tr>
                <th>الكود المرجعي</th>
                <th>اسم المريض</th>
                <th>السرير المطلوب</th>
                <th>هاتف التواصل</th>
                <th>تاريخ الطلب</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 text-muted d-block mb-2" />
                    لا توجد طلبات واردة مطابقة لهذا التصنيف
                  </td>
                </tr>
              ) : (
                filtered.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <code className="text-primary fw-bold fs-6">{req.ref}</code>
                    </td>
                    <td>
                      <div className="fw-bold text-dark">{req.patientName}</div>
                      <small className="text-muted text-truncate d-inline-block" style={{ maxWidth: "200px" }}>
                        {req.notes || "لا توجد ملاحظات سريرية إضافية"}
                      </small>
                    </td>
                    <td>
                      <span className="badge bg-mint text-primary-dark">
                        {bedTypeLabel(req.bedType)}
                      </span>
                      {req.bedId && (
                        <small className="d-block text-success fw-bold mt-1">
                          السرير: {req.bedId.split(":")[1] || req.bedId}
                        </small>
                      )}
                    </td>
                    <td dir="ltr" className="small fw-semibold">
                      {req.phone}
                    </td>
                    <td>
                      <small className="text-muted">
                        {req.createdAt ? new Date(req.createdAt).toLocaleDateString("ar-EG") : "اليوم"}
                      </small>
                    </td>
                    <td>
                      {req.status === "pending" ? (
                        <span className="badge bg-warning text-dark">
                          <i className="bi bi-hourglass-split me-1" /> قيد المراجعة
                        </span>
                      ) : req.status === "approved" ? (
                        <span className="badge bg-success">
                          <i className="bi bi-check-circle-fill me-1" /> معتمد (حجز سرير)
                        </span>
                      ) : req.status === "arrived" ? (
                        <span className="badge bg-info text-white">
                          <i className="bi bi-geo-alt-fill me-1" /> وصل للاستقبال
                        </span>
                      ) : req.status === "admitted" ? (
                        <span className="badge bg-primary">
                          <i className="bi bi-hospital-fill me-1" /> تم التسكين بالسرير
                        </span>
                      ) : (
                        <span className="badge bg-danger">
                          <i className="bi bi-x-circle-fill me-1" /> تم الاعتذار
                        </span>
                      )}
                    </td>
                    <td>
                      <div className="d-flex gap-1 align-items-center">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => setSelectedRequest(req)}
                          title="عرض التفاصيل"
                        >
                          <i className="bi bi-eye" />
                        </button>

                        {req.status === "pending" && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-success fw-bold"
                              onClick={() => handleApprove(req.ref)}
                              title="قبول وتخصيص سرير شاغر (حجز)"
                            >
                              <i className="bi bi-check-lg" /> قبول
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => setRejectModalReq(req)}
                              title="اعتذار مع ذكر السبب"
                            >
                              <i className="bi bi-x-lg" />
                            </button>
                          </>
                        )}

                        {req.status === "approved" && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-info fw-bold"
                              onClick={() => handleArrive(req.ref)}
                              title="تسجيل وصول المريض للمستشفى"
                            >
                              <i className="bi bi-person-check" /> وصل
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-primary fw-bold"
                              onClick={() => handleAdmit(req.ref)}
                              title="إدخال وتسكين سريري نهائي (تحويل السرير لمشغول)"
                            >
                              <i className="bi bi-box-arrow-in-down" /> تسكين
                            </button>
                          </>
                        )}

                        {req.status === "arrived" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-primary fw-bold"
                            onClick={() => handleAdmit(req.ref)}
                            title="إدخال وتسكين سريري نهائي (تحويل السرير لمشغول)"
                          >
                            <i className="bi bi-box-arrow-in-down me-1" /> تسكين بالسرير
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Details Modal */}
      {selectedRequest && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">تفاصيل طلب الحجز #{selectedRequest.ref}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedRequest(null)}
                />
              </div>
              <div className="modal-body p-4">
                <div className="mb-3 text-center p-3 bg-light rounded-3">
                  <div className="fs-5 fw-bold text-primary mb-1">{selectedRequest.patientName}</div>
                  <div className="text-muted small">هاتف التواصل: {selectedRequest.phone}</div>
                </div>

                <div className="row g-2 small mb-3">
                  <div className="col-6">
                    <span className="text-muted d-block">نوع السرير المطلوب:</span>
                    <strong className="text-dark">{bedTypeLabel(selectedRequest.bedType)}</strong>
                  </div>
                  <div className="col-6">
                    <span className="text-muted d-block">حالة الطلب:</span>
                    <strong className="text-dark">{selectedRequest.status}</strong>
                  </div>
                  {selectedRequest.bedId && (
                    <div className="col-12">
                      <span className="text-muted d-block">السرير المخصص:</span>
                      <strong className="text-success">{selectedRequest.bedId}</strong>
                    </div>
                  )}
                  {selectedRequest.expiresAt && (
                    <div className="col-12">
                      <span className="text-muted d-block">مهلة الحجز المؤقت تنتهي:</span>
                      <strong className="text-danger">
                        {new Date(selectedRequest.expiresAt).toLocaleTimeString("ar-EG")}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <label className="text-muted small fw-bold d-block">الملاحظات الطبية للمريض:</label>
                  <div className="p-3 bg-light rounded-3 text-secondary small">
                    {selectedRequest.notes || "لا توجد ملاحظات مسجلة."}
                  </div>
                </div>

                {selectedRequest.rejectReason && (
                  <div className="alert alert-danger py-2 small">
                    <strong>سبب الاعتذار:</strong> {selectedRequest.rejectReason}
                  </div>
                )}
              </div>
              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSelectedRequest(null)}
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalReq && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">الاعتذار عن طلب المريض</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRejectModalReq(null)}
                />
              </div>
              <div className="modal-body p-4">
                <p className="text-muted small mb-3">
                  يرجى توضيح سبب الاعتذار عن طلب المريض <strong>{rejectModalReq.patientName}</strong>:
                </p>
                <div className="mb-3">
                  <label className="form-label small fw-bold">سبب الاعتذار</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="مثال: عدم توفر طبيب استشاري للقسم حالياً أو إشغال كافة أجهزة التنفس الصناعي..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer border-top">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setRejectModalReq(null)}
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  className="btn btn-danger px-4 fw-bold"
                  onClick={handleConfirmReject}
                >
                  تأكيد الاعتذار
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
