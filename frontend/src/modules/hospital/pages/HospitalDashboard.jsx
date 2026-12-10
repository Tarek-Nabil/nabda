// Nabda Hospital Portal Dashboard (Isolated to Active Hospital Account)
import React from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { BED_STATUS_LABEL } from "../../../utils/constants";
import { bedTypeLabel } from "../../../utils/helpers";

export function HospitalDashboard() {
  const {
    activeHospital,
    activeHospitalBeds,
    activeHospitalRequests,
    updateBedStatus,
    approvePatientRequest,
    rejectPatientRequest,
  } = usePlatform();

  // Metrics for THIS hospital only
  const totalBeds = activeHospitalBeds.length;
  const availBeds = activeHospitalBeds.filter((b) => b.status === "available").length;
  const occupiedBeds = activeHospitalBeds.filter((b) => b.status === "occupied").length;
  const reservedBeds = activeHospitalBeds.filter((b) => b.status === "reserved").length;
  const cleaningBeds = activeHospitalBeds.filter((b) => b.status === "cleaning").length;
  const pendingRequests = activeHospitalRequests.filter((r) => r.status === "pending");

  return (
    <div className="container-fluid p-0">
      {/* Top Banner with Hospital Info */}
      <div className="nb-card p-4 shadow-sm mb-4 bg-white border-primary-subtle">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <img
              src={activeHospital?.image}
              alt={activeHospital?.name}
              className="rounded-4 object-fit-cover shadow-sm border"
              style={{ width: "64px", height: "64px" }}
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <h3 className="fw-bold mb-0 text-dark">{activeHospital?.name}</h3>
                <span className="badge bg-mint text-primary-dark">{activeHospital?.type}</span>
                {activeHospital?.verified && (
                  <span className="badge bg-success-subtle text-success">
                    <i className="bi bi-patch-check-fill" /> موثق
                  </span>
                )}
              </div>
              <p className="text-muted small mb-0">
                <i className="bi bi-geo-alt me-1 text-primary" />
                {activeHospital?.area} — {activeHospital?.address}
              </p>
            </div>
          </div>

          <div className="d-flex gap-2">
            <Link to="/hospital/beds" className="btn btn-primary d-flex align-items-center gap-1 shadow-sm">
              <i className="bi bi-heart-pulse-fill" />
              <span>إدارة الأسرّة ({totalBeds})</span>
            </Link>
            <Link to="/hospital/requests" className="btn btn-outline-danger d-flex align-items-center gap-1">
              <i className="bi bi-inbox-fill" />
              <span>الطلبات المعلقة ({pendingRequests.length})</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid (6 KPIs) */}
      <div className="row g-3 mb-4">
        {/* Total Beds */}
        <div className="col-6 col-md-4 col-xl-2">
          <div className="nb-stat-card shadow-sm p-3">
            <div className="nb-stat-icon bg-light text-dark" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
              <i className="bi bi-hospital" />
            </div>
            <div>
              <div className="fs-4 fw-bold">{totalBeds}</div>
              <small className="text-muted fw-bold">إجمالي الأسرّة</small>
            </div>
          </div>
        </div>

        {/* Available Beds */}
        <div className="col-6 col-md-4 col-xl-2">
          <div className="nb-stat-card shadow-sm p-3 border-success-subtle">
            <div className="nb-stat-icon bg-success text-white" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
              <i className="bi bi-check-lg" />
            </div>
            <div>
              <div className="fs-4 fw-bold text-success">{availBeds}</div>
              <small className="text-muted fw-bold">شاغر ومتاح</small>
            </div>
          </div>
        </div>

        {/* Occupied Beds */}
        <div className="col-6 col-md-4 col-xl-2">
          <div className="nb-stat-card shadow-sm p-3">
            <div className="nb-stat-icon bg-danger text-white" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
              <i className="bi bi-person-fill" />
            </div>
            <div>
              <div className="fs-4 fw-bold text-danger">{occupiedBeds}</div>
              <small className="text-muted fw-bold">مشغول بمرضى</small>
            </div>
          </div>
        </div>

        {/* Reserved Beds */}
        <div className="col-6 col-md-4 col-xl-2">
          <div className="nb-stat-card shadow-sm p-3">
            <div className="nb-stat-icon bg-info text-white" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
              <i className="bi bi-bookmark-check" />
            </div>
            <div>
              <div className="fs-4 fw-bold text-info">{reservedBeds}</div>
              <small className="text-muted fw-bold">حجز مؤقت</small>
            </div>
          </div>
        </div>

        {/* Cleaning/Maintenance Beds */}
        <div className="col-6 col-md-4 col-xl-2">
          <div className="nb-stat-card shadow-sm p-3">
            <div className="nb-stat-icon bg-warning text-dark" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
              <i className="bi bi-shield-shaded" />
            </div>
            <div>
              <div className="fs-4 fw-bold text-warning-emphasis">{cleaningBeds}</div>
              <small className="text-muted fw-bold">تطهير / صيانة</small>
            </div>
          </div>
        </div>

        {/* Pending Requests */}
        <div className="col-6 col-md-4 col-xl-2">
          <div className="nb-stat-card shadow-sm p-3 border-danger">
            <div className="nb-stat-icon bg-danger-subtle text-danger" style={{ width: "42px", height: "42px", fontSize: "1.2rem" }}>
              <i className="bi bi-hourglass-split" />
            </div>
            <div>
              <div className="fs-4 fw-bold text-danger">{pendingRequests.length}</div>
              <small className="text-muted fw-bold">طلبات واردة</small>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column: Quick Pending Requests Action Table */}
        <div className="col-12 col-lg-7">
          <div className="nb-card shadow-sm mb-4">
            <div className="nb-card-header d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0 text-dark">
                <i className="bi bi-inbox-fill text-danger me-2" />
                الطلبات الواردة العاجلة لمستشفاكم
              </h5>
              <Link to="/hospital/requests" className="btn btn-sm btn-link text-decoration-none">
                عرض جميع الطلبات ({activeHospitalRequests.length})
              </Link>
            </div>

            <div className="nb-card-body p-0">
              {pendingRequests.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-check2-circle fs-2 text-success d-block mb-2" />
                  <p className="mb-0 fw-semibold">لا توجد طلبات حجز معلقة حالياً في هذا المستشفى.</p>
                  <small className="text-muted">الطلبات الجديدة ستظهر هنا فور إرسالها من المرضى.</small>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="nb-table">
                    <thead>
                      <tr>
                        <th>رقم الطلب</th>
                        <th>اسم المريض</th>
                        <th>نوع السرير</th>
                        <th>الهاتف</th>
                        <th>الإجراء السريع</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingRequests.slice(0, 5).map((req) => (
                        <tr key={req.id}>
                          <td>
                            <code className="text-primary fw-bold">{req.ref}</code>
                          </td>
                          <td>
                            <div className="fw-bold">{req.patientName}</div>
                            <small className="text-muted">{req.notes || "لا توجد ملاحظات إضافية"}</small>
                          </td>
                          <td>
                            <span className="badge bg-mint text-primary-dark">
                              {bedTypeLabel(req.bedType)}
                            </span>
                          </td>
                          <td dir="ltr" className="small">
                            {req.phone}
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button
                                className="btn btn-xs btn-success"
                                onClick={() => approvePatientRequest(req.ref)}
                                title="موافقة وتخصيص سرير"
                              >
                                <i className="bi bi-check-lg" /> قبول
                              </button>
                              <button
                                className="btn btn-xs btn-outline-danger"
                                onClick={() => rejectPatientRequest(req.ref, "عفواً لا يتوفر سرير شاغر")}
                                title="اعتذار"
                              >
                                <i className="bi bi-x-lg" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Live Bed Status Editor */}
        <div className="col-12 col-lg-5">
          <div className="nb-card shadow-sm mb-4">
            <div className="nb-card-header d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">
                <i className="bi bi-heart-pulse text-primary me-2" />
                تحديث سريع لحالة الأسرّة
              </h5>
              <Link to="/hospital/beds" className="btn btn-sm btn-link text-decoration-none">
                إدارة الأسرّة
              </Link>
            </div>
            <div className="nb-card-body p-0" style={{ maxHeight: "400px", overflowY: "auto" }}>
              <ul className="list-group list-group-flush small">
                {activeHospitalBeds.slice(0, 8).map((bed) => (
                  <li key={bed.id} className="list-group-item px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-bold text-dark">{bed.number} — {bedTypeLabel(bed.type)}</div>
                      <small className="text-muted">
                        {bed.oxygen && "أكسجين • "}
                        {bed.ventilator && "تنفس صناعي • "}
                        {bed.roomNumber || "غرفة عامة"}
                      </small>
                    </div>

                    <div>
                      <select
                        className="form-select form-select-sm"
                        style={{ width: "130px", fontSize: "0.85rem" }}
                        value={bed.status}
                        onChange={(e) => updateBedStatus(bed.id, e.target.value)}
                      >
                        <option value="available">متاح شاغر</option>
                        <option value="occupied">مشغول</option>
                        <option value="cleaning">قيد التطهير</option>
                        <option value="reserved">محجوز</option>
                      </select>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
