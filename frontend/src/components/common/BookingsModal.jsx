// Nabda Bookings Quick Modal (React JavaScript Only)
import React from "react";
import { Link } from "react-router-dom";
import { useNabda } from "../../context/NabdaContext";
import { bedTypeLabel, formatDate } from "../../utils/helpers";
import { INITIAL_HOSPITALS } from "../../utils/constants";

export function BookingsModal() {
  const { requests, bookingsModalOpen, setBookingsModalOpen } = useNabda();

  if (!bookingsModalOpen) return null;

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
            <i className="bi bi-check-circle-fill me-1" /> تمت الموافقة
          </span>
        );
      case "rejected":
        return (
          <span className="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">
            <i className="bi bi-x-circle-fill me-1" /> تم الاعتذار
          </span>
        );
      default:
        return (
          <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle px-2 py-1">
            <i className="bi bi-hourglass-split me-1" /> في انتظار التأكيد
          </span>
        );
    }
  };

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      style={{ backgroundColor: "rgba(24, 59, 58, 0.6)", backdropFilter: "blur(4px)", zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
        <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
          <div className="modal-header border-bottom px-4 py-3 bg-light d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold mb-0">
              <i className="bi bi-bookmark-check-fill text-primary me-2" />
              حجوزاتي وطلبات الأسرة ({requests.length})
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="إغلاق"
              onClick={() => setBookingsModalOpen(false)}
            />
          </div>

          <div className="modal-body p-4">
            {requests.length === 0 ? (
              <div className="text-center py-4">
                <div className="bl-icon bl-icon-lg mx-auto mb-3">
                  <i className="bi bi-journal-x text-muted" />
                </div>
                <h5 className="fw-bold mb-2">لا توجد لديك حجوزات سابقة</h5>
                <p className="text-muted small mb-4">
                  عندما ترسل طلب حجز سرير في أي مستشفى، سيظهر طلبك وحالته وتفاصيله هنا فوراً.
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <Link
                    to="/search"
                    className="btn bl-btn-primary px-4"
                    onClick={() => setBookingsModalOpen(false)}
                  >
                    <i className="bi bi-search me-1" /> ابحث عن سرير الآن
                  </Link>
                </div>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {requests.map((req) => {
                  const hospital = INITIAL_HOSPITALS.find((h) => h.id === req.hospitalId);
                  return (
                    <div key={req.ref} className="p-3 border rounded-3 bg-white d-flex flex-column gap-2 shadow-sm">
                      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2">
                        <div>
                          <strong className="fs-6 text-dark d-block mb-1">
                            {hospital?.name || "مستشفى في المنيا"}
                          </strong>
                          <div className="small text-muted d-flex flex-wrap gap-2 align-items-center">
                            <span>
                              <i className="bi bi-hospital text-primary me-1" />
                              {bedTypeLabel(req.bedType)}
                            </span>
                            <span>• المريض: <strong>{req.patientName}</strong></span>
                            <span>• هاتف: {req.phone}</span>
                          </div>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          {getStatusBadge(req.status)}
                          <span className="badge bg-light text-secondary border">#{req.ref}</span>
                        </div>
                      </div>

                      <div className="d-flex flex-wrap justify-content-between align-items-center pt-2 border-top mt-1 small">
                        <span className="text-muted">
                          <i className="bi bi-calendar3 me-1" /> {formatDate(req.createdAt)}
                        </span>
                        <Link
                          to={`/request/${req.ref}`}
                          className="btn btn-sm bl-btn-outline py-1 px-3"
                          onClick={() => setBookingsModalOpen(false)}
                        >
                          <i className="bi bi-eye me-1" /> عرض تفاصيل الطلب
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="modal-footer border-top px-4 py-2 bg-light d-flex justify-content-between">
            <Link
              to="/dashboard"
              className="btn btn-sm btn-link text-decoration-none text-muted"
              onClick={() => setBookingsModalOpen(false)}
            >
              <i className="bi bi-sliders me-1" /> لوحة تحكم المستشفى
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setBookingsModalOpen(false)}
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
