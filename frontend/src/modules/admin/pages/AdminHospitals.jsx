// Nabda Super Admin - All Hospitals Management
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { AREAS } from "../../../utils/constants";

export function AdminHospitals() {
  const { hospitals, beds, toggleHospitalStatus } = usePlatform();
  const [searchTerm, setSearchTerm] = useState("");
  const [areaFilter, setAreaFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filtered = hospitals.filter((h) => {
    const matchSearch =
      h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (h.nameEn && h.nameEn.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (h.phone && h.phone.includes(searchTerm));
    const matchArea = areaFilter === "all" || h.area === areaFilter;
    const matchStatus = statusFilter === "all" || h.status === statusFilter;
    return matchSearch && matchArea && matchStatus;
  });

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">إدارة المستشفيات والصروح الطبية</h2>
          <p className="text-muted small mb-0">
            متابعة {hospitals.length} مستشفى وصرح طبي مسجل في محافظة المنيا
          </p>
        </div>
        <Link to="/admin/hospitals/new" className="btn btn-primary d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-plus-circle" />
          <span>إضافة مستشفى جديد</span>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="nb-card shadow-sm p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-start-0 text-muted">
                <i className="bi bi-search" />
              </span>
              <input
                type="text"
                className="form-control border-end-0"
                placeholder="ابحث باسم المستشفى، الاسم الإنجليزي، أو الهاتف..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
            >
              <option value="all">جميع المراكز والمدن</option>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">جميع الحالات (نشط / معطل)</option>
              <option value="active">نشط فقط</option>
              <option value="inactive">معطل فقط</option>
            </select>
          </div>

          <div className="col-12 col-md-1 text-md-end">
            <button
              className="btn btn-outline-secondary w-100"
              onClick={() => {
                setSearchTerm("");
                setAreaFilter("all");
                setStatusFilter("all");
              }}
              title="إعادة التعيين"
            >
              <i className="bi bi-arrow-counterclockwise" />
            </button>
          </div>
        </div>
      </div>

      {/* Hospitals Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table">
            <thead>
              <tr>
                <th>المستشفى</th>
                <th>المركز</th>
                <th>النوع والملكية</th>
                <th>الأسرّة الشاغرة</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2 text-muted" />
                    لا توجد مستشفيات مطابقة لمعايير البحث
                  </td>
                </tr>
              ) : (
                filtered.map((h) => {
                  const hBeds = beds.filter((b) => b.hospitalId === h.id);
                  const avail = hBeds.filter((b) => b.status === "available").length;

                  return (
                    <tr key={h.id}>
                      <td>
                        <div className="d-flex align-items-center gap-3">
                          <img
                            src={h.image}
                            alt={h.name}
                            className="rounded-3 object-fit-cover shadow-sm"
                            style={{ width: "46px", height: "46px" }}
                            onError={(e) => {
                              e.target.style.display = "none";
                            }}
                          />
                          <div>
                            <div className="fw-bold text-dark">{h.name}</div>
                            <small className="text-muted d-block">{h.nameEn || h.phone}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-light text-dark border">{h.area}</span>
                        <div className="small text-muted text-truncate mt-1" style={{ maxWidth: "200px" }}>
                          {h.address}
                        </div>
                      </td>
                      <td>
                        <span className="badge bg-mint text-primary-dark">{h.type}</span>
                        {h.verified && (
                          <span className="badge bg-success-subtle text-success ms-1">
                            <i className="bi bi-patch-check-fill" /> موثق
                          </span>
                        )}
                      </td>
                      <td>
                        <div>
                          <span className={`fw-bold ${avail > 0 ? "text-success" : "text-danger"}`}>
                            {avail} سرير متاح
                          </span>
                          <small className="text-muted d-block">من أصل {hBeds.length} سرير</small>
                        </div>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            h.status === "active" ? "btn-outline-success" : "btn-outline-danger"
                          }`}
                          onClick={() => toggleHospitalStatus(h.id)}
                          title="اضغط لتغيير الحالة"
                        >
                          <i
                            className={`bi ${
                              h.status === "active" ? "bi-check-circle-fill" : "bi-x-circle-fill"
                            } me-1`}
                          />
                          {h.status === "active" ? "نشط ومفعل" : "معطل"}
                        </button>
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <Link
                            to={`/admin/hospitals/${h.id}`}
                            className="btn btn-sm btn-outline-primary"
                            title="تفاصيل وتعديل"
                          >
                            <i className="bi bi-pencil-square" />
                          </Link>
                          <Link
                            to={`/hospital/${h.id}`}
                            className="btn btn-sm btn-outline-secondary"
                            target="_blank"
                            title="معاينة الصفحة العامة"
                          >
                            <i className="bi bi-eye" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
