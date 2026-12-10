// Nabda Super Admin Overview Dashboard
import React from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";

export function AdminDashboard() {
  const { hospitals, beds, applications, accounts, activities } = usePlatform();

  // Metrics
  const totalHospitals = hospitals.length;
  const activeHospitals = hospitals.filter((h) => h.status === "active").length;
  const inactiveHospitals = hospitals.filter((h) => h.status === "inactive").length;
  const totalBeds = beds.length;
  const availableBeds = beds.filter((b) => b.status === "available").length;
  const occupiedBeds = beds.filter((b) => b.status === "occupied" || b.status === "reserved").length;
  const pendingApps = applications.filter((a) => a.status === "pending").length;

  return (
    <div className="container-fluid p-0">
      {/* Page Title & Quick Actions */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">نظرة عامة على المنظومة</h2>
          <p className="text-muted small mb-0">
            متابعة الصروح الطبية، إشغال الأسرّة، وتراخيص الكوادر في محافظة المنيا
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/hospitals/new" className="btn btn-primary d-flex align-items-center gap-1 shadow-sm">
            <i className="bi bi-plus-lg" />
            <span>إضافة صرح طبي</span>
          </Link>
          <Link to="/admin/applications" className="btn btn-outline-secondary d-flex align-items-center gap-1">
            <i className="bi bi-inbox" />
            <span>طلبات الانضمام ({pendingApps})</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="row g-3 mb-4">
        {/* Total Hospitals */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="nb-stat-card shadow-sm">
            <div className="nb-stat-icon bg-primary text-white">
              <i className="bi bi-hospital" />
            </div>
            <div>
              <div className="nb-stat-val">{totalHospitals}</div>
              <div className="nb-stat-label">إجمالي المستشفيات</div>
              <small className="text-success fw-bold">
                <i className="bi bi-check-circle-fill me-1" />
                {activeHospitals} نشط حالياً
              </small>
            </div>
          </div>
        </div>

        {/* Active vs Inactive */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="nb-stat-card shadow-sm">
            <div className="nb-stat-icon bg-warning bg-opacity-25 text-warning-emphasis">
              <i className="bi bi-pause-circle" />
            </div>
            <div>
              <div className="nb-stat-val">{inactiveHospitals}</div>
              <div className="nb-stat-label">مستشفيات متوقفة / معطلة</div>
              <small className="text-muted">بحاجة لمراجعة التراخيص</small>
            </div>
          </div>
        </div>

        {/* Total & Available Beds */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="nb-stat-card shadow-sm">
            <div className="nb-stat-icon bg-success text-white">
              <i className="bi bi-heart-pulse" />
            </div>
            <div>
              <div className="nb-stat-val">{availableBeds}</div>
              <div className="nb-stat-label">أسرّة شاغرة متاحة</div>
              <small className="text-muted">من أصل {totalBeds} سرير مسجل</small>
            </div>
          </div>
        </div>

        {/* Pending Applications */}
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="nb-stat-card shadow-sm">
            <div className="nb-stat-icon bg-danger text-white">
              <i className="bi bi-file-earmark-medical" />
            </div>
            <div>
              <div className="nb-stat-val">{pendingApps}</div>
              <div className="nb-stat-label">طلبات انضمام معلقة</div>
              <small className="text-danger fw-bold">تتطلب المراجعة والاعتماد</small>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Sections: Hospitals List & Activity Feed */}
      <div className="row g-4">
        {/* Left/Main Column: Hospitals Overview Table */}
        <div className="col-12 col-lg-8">
          <div className="nb-card shadow-sm mb-4">
            <div className="nb-card-header d-flex justify-content-between align-items-center">
              <h5 className="fw-bold mb-0">المستشفيات المسجلة في المنيا</h5>
              <Link to="/admin/hospitals" className="btn btn-sm btn-link text-decoration-none">
                عرض الكل ({hospitals.length})
              </Link>
            </div>
            <div className="table-responsive">
              <table className="nb-table">
                <thead>
                  <tr>
                    <th>المستشفى</th>
                    <th>المركز / النطاق</th>
                    <th>النوع</th>
                    <th>الأسرّة الشاغرة</th>
                    <th>الحالة</th>
                    <th>الإجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {hospitals.slice(0, 5).map((h) => {
                    const hBeds = beds.filter((b) => b.hospitalId === h.id);
                    const avail = hBeds.filter((b) => b.status === "available").length;
                    return (
                      <tr key={h.id}>
                        <td>
                          <div className="fw-bold text-dark">{h.name}</div>
                          <small className="text-muted">{h.phone}</small>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border">{h.area}</span>
                        </td>
                        <td>
                          <span className="badge bg-mint text-primary-dark">{h.type}</span>
                        </td>
                        <td>
                          <span className={`fw-bold ${avail > 0 ? "text-success" : "text-danger"}`}>
                            {avail} / {hBeds.length}
                          </span>
                        </td>
                        <td>
                          {h.status === "active" ? (
                            <span className="badge bg-success-subtle text-success border border-success-subtle">
                              نشط
                            </span>
                          ) : (
                            <span className="badge bg-danger-subtle text-danger border border-danger-subtle">
                              معطل
                            </span>
                          )}
                        </td>
                        <td>
                          <Link to={`/admin/hospitals/${h.id}`} className="btn btn-sm btn-outline-primary">
                            تفاصيل
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="row g-3">
            <div className="col-sm-6">
              <div className="card border-0 bg-white p-3 rounded-4 shadow-sm border-start border-primary border-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 bg-mint text-primary rounded-3">
                    <i className="bi bi-people fs-4" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">حسابات الكوادر الطبية</h6>
                    <p className="text-muted small mb-2">{accounts.length} حساب معتمد</p>
                    <Link to="/admin/accounts" className="small fw-bold text-decoration-none">
                      إدارة الحسابات والصلاحيات &larr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-sm-6">
              <div className="card border-0 bg-white p-3 rounded-4 shadow-sm border-start border-info border-4">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-3 bg-info bg-opacity-10 text-info rounded-3">
                    <i className="bi bi-gear-wide-connected fs-4" />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">إعدادات المنظومة</h6>
                    <p className="text-muted small mb-2">إدارة سياسات الحجز و 123</p>
                    <Link to="/admin/settings" className="small fw-bold text-decoration-none">
                      ضبط المنظومة العامة &larr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Platform Activity Feed & Bed Distribution */}
        <div className="col-12 col-lg-4">
          {/* Bed Occupancy Card */}
          <div className="nb-card shadow-sm mb-4">
            <div className="nb-card-header">
              <h6 className="fw-bold mb-0">توزيع إشغال الأسرّة</h6>
            </div>
            <div className="nb-card-body">
              <div className="mb-3">
                <div className="d-flex justify-content-between small fw-bold mb-1">
                  <span>الأسرّة المتاحة حالياً</span>
                  <span className="text-success">{Math.round((availableBeds / (totalBeds || 1)) * 100)}%</span>
                </div>
                <div className="progress" style={{ height: "8px" }}>
                  <div
                    className="progress-bar bg-success"
                    style={{ width: `${(availableBeds / (totalBeds || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between small fw-bold mb-1">
                  <span>الأسرّة المشغولة والمحجوزة</span>
                  <span className="text-danger">{Math.round((occupiedBeds / (totalBeds || 1)) * 100)}%</span>
                </div>
                <div className="progress" style={{ height: "8px" }}>
                  <div
                    className="progress-bar bg-danger"
                    style={{ width: `${(occupiedBeds / (totalBeds || 1)) * 100}%` }}
                  />
                </div>
              </div>

              <div className="p-2 bg-light rounded-3 small text-muted text-center mt-3">
                <i className="bi bi-shield-check text-primary me-1" />
                تحديث لحظي لجميع المراكز بمحافظة المنيا
              </div>
            </div>
          </div>

          {/* Activity Log Feed */}
          <div className="nb-card shadow-sm">
            <div className="nb-card-header d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">سجل النشاط المباشر</h6>
              <span className="badge bg-mint text-primary-dark">مباشر</span>
            </div>
            <div className="nb-card-body p-0">
              <ul className="list-group list-group-flush small">
                {activities.slice(0, 6).map((act) => (
                  <li key={act.id} className="list-group-item px-3 py-2 border-bottom d-flex gap-2 align-items-start">
                    <span className="badge bg-light text-primary border mt-1">
                      <i className="bi bi-dot" />
                    </span>
                    <div className="flex-grow-1">
                      <div className="text-dark fw-semibold">{act.text}</div>
                      <small className="text-muted">{act.time}</small>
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
