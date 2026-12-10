// Nabda Super Admin - Platform Reports & Analytics
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";
import { BED_TYPES, AREAS } from "../../../utils/constants";
import { bedTypeLabel } from "../../../utils/helpers";

export function AdminReports() {
  const { hospitals, beds, requests, accounts } = usePlatform();
  const [selectedArea, setSelectedArea] = useState("all");

  const totalBeds = beds.length;
  const availableBeds = beds.filter((b) => b.status === "available").length;
  const occupiedBeds = beds.filter((b) => b.status === "occupied").length;
  const cleaningBeds = beds.filter((b) => b.status === "cleaning").length;
  const reservedBeds = beds.filter((b) => b.status === "reserved").length;

  const occupancyRate = totalBeds > 0 ? Math.round(((occupiedBeds + reservedBeds) / totalBeds) * 100) : 0;
  const approvedRequests = requests.filter((r) => r.status === "approved").length;
  const pendingRequests = requests.filter((r) => r.status === "pending").length;
  const rejectedRequests = requests.filter((r) => r.status === "rejected").length;

  // Breakdown per Bed Type
  const bedBreakdown = BED_TYPES.map((type) => {
    const typeBeds = beds.filter((b) => b.type === type.id);
    const avail = typeBeds.filter((b) => b.status === "available").length;
    const occ = typeBeds.filter((b) => b.status === "occupied" || b.status === "reserved").length;
    return {
      id: type.id,
      label: type.label,
      total: typeBeds.length,
      available: avail,
      occupied: occ,
      rate: typeBeds.length > 0 ? Math.round((occ / typeBeds.length) * 100) : 0,
    };
  });

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">التقارير الإحصائية والتحليلات</h2>
          <p className="text-muted small mb-0">
            مؤشرات الإشغال والطلب على الأسرّة الحرجة بمحافظة المنيا
          </p>
        </div>
        <button
          className="btn btn-outline-primary d-flex align-items-center gap-2"
          onClick={() => window.print()}
        >
          <i className="bi bi-printer-fill" />
          <span>طباعة التقرير الشامل</span>
        </button>
      </div>

      {/* Top Stat Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="nb-card p-3 shadow-sm border-start border-4 border-primary">
            <span className="text-muted small">نسبة الإشغال الإجمالية</span>
            <div className="fs-3 fw-bold text-dark mt-1">{occupancyRate}%</div>
            <div className="progress mt-2" style={{ height: "6px" }}>
              <div className="progress-bar bg-primary" style={{ width: `${occupancyRate}%` }} />
            </div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="nb-card p-3 shadow-sm border-start border-4 border-success">
            <span className="text-muted small">الأسرّة المتاحة الشاغرة</span>
            <div className="fs-3 fw-bold text-success mt-1">{availableBeds} سرير</div>
            <small className="text-muted fs-xs">جاهز للاستقبال الفوري</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="nb-card p-3 shadow-sm border-start border-4 border-warning">
            <span className="text-muted small">طلبات حجز قيد المراجعة</span>
            <div className="fs-3 fw-bold text-warning-emphasis mt-1">{pendingRequests} طلب</div>
            <small className="text-muted fs-xs">بأقسام الاستقبال بالمستشفيات</small>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="nb-card p-3 shadow-sm border-start border-4 border-info">
            <span className="text-muted small">إجمالي طلبات الحجز المعتمدة</span>
            <div className="fs-3 fw-bold text-info mt-1">{approvedRequests} طلب</div>
            <small className="text-muted fs-xs">تم تخصيص أسرّة بنجاح</small>
          </div>
        </div>
      </div>

      {/* Breakdown By Bed Type */}
      <div className="nb-card p-4 mb-4 shadow-sm">
        <h3 className="fs-5 fw-bold mb-3">توزيع الإشغال حسب التخصص الطبي</h3>
        <div className="table-responsive">
          <table className="nb-table align-middle">
            <thead>
              <tr>
                <th>نوع السرير الطبي</th>
                <th>إجمالي الأسرّة</th>
                <th>المتاح الشاغر</th>
                <th>المشغول / المحجوز</th>
                <th>معدل الإشغال</th>
              </tr>
            </thead>
            <tbody>
              {bedBreakdown.map((row) => (
                <tr key={row.id}>
                  <td>
                    <span className="fw-bold text-dark">{row.label}</span>
                  </td>
                  <td>{row.total}</td>
                  <td>
                    <span className="badge bg-success-subtle text-success">{row.available} شاغر</span>
                  </td>
                  <td>
                    <span className="badge bg-danger-subtle text-danger">{row.occupied} مشغول</span>
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      <div className="progress flex-grow-1" style={{ height: "8px" }}>
                        <div
                          className={`progress-bar ${row.rate > 80 ? "bg-danger" : row.rate > 50 ? "bg-warning" : "bg-success"}`}
                          style={{ width: `${row.rate}%` }}
                        />
                      </div>
                      <span className="small fw-bold">{row.rate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hospital Breakdown */}
      <div className="nb-card p-4 shadow-sm">
        <h3 className="fs-5 fw-bold mb-3">جاهزية المستشفيات المسجلة بالمنيا</h3>
        <div className="table-responsive">
          <table className="nb-table align-middle">
            <thead>
              <tr>
                <th>اسم المستشفى</th>
                <th>المركز / المنطقة</th>
                <th>التبعية</th>
                <th>حالة الربط</th>
                <th>إجمالي الأسرّة</th>
                <th>الأسرّة الشاغرة</th>
              </tr>
            </thead>
            <tbody>
              {hospitals.map((h) => {
                const hBeds = beds.filter((b) => b.hospitalId === h.id);
                const hAvail = hBeds.filter((b) => b.status === "available").length;
                return (
                  <tr key={h.id}>
                    <td>
                      <div className="fw-bold text-dark">{h.name}</div>
                      <small className="text-muted">{h.address}</small>
                    </td>
                    <td>{h.area}</td>
                    <td>
                      <span className="badge bg-light text-dark border">{h.type}</span>
                    </td>
                    <td>
                      <span className={`badge ${h.status === "active" ? "bg-success" : "bg-danger"}`}>
                        {h.status === "active" ? "متصل ونشط" : "معطل"}
                      </span>
                    </td>
                    <td className="fw-bold">{hBeds.length}</td>
                    <td>
                      <span className="badge bg-success-subtle text-success fs-xs">
                        {hAvail} شاغر
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
