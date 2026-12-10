// Nabda Super Admin - Activity Audit Log (Platform-Wide)
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";

export function AdminActivity() {
  const { activities } = usePlatform();
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = activities.filter((act) => {
    if (filterType !== "all" && act.type !== filterType) return false;
    if (searchTerm.trim() && !act.text.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getTypeMeta = (type) => {
    switch (type) {
      case "request":
        return { label: "طلبات الحجز", color: "text-primary", bg: "bg-primary-subtle", icon: "bi-inbox-fill" };
      case "bed":
        return { label: "حركات الأسرّة", color: "text-success", bg: "bg-success-subtle", icon: "bi-heart-pulse-fill" };
      case "hospital":
        return { label: "المستشفيات", color: "text-warning", bg: "bg-warning-subtle", icon: "bi-hospital-fill" };
      case "account":
        return { label: "الحسابات", color: "text-info", bg: "bg-info-subtle", icon: "bi-person-badge-fill" };
      case "search":
        return { label: "استعلامات المرضى", color: "text-secondary", bg: "bg-secondary-subtle", icon: "bi-search" };
      default:
        return { label: "نظام", color: "text-dark", bg: "bg-light", icon: "bi-gear-fill" };
    }
  };

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">سجل النشاط العام والتدقيق اللحظي</h2>
          <p className="text-muted small mb-0">
            تدقيق شامل لجميع حركات المنظومة عبر مستشفيات محافظة المنيا ({activities.length} عملية مسجلة)
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="nb-card p-3 mb-4 shadow-sm">
        <div className="row g-3 align-items-center">
          <div className="col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted" />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="ابحث في سجل العمليات والتدقيق..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="col-md-6 d-flex gap-2 justify-content-md-end flex-wrap">
            <button
              className={`btn btn-sm ${filterType === "all" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterType("all")}
            >
              الكل ({activities.length})
            </button>
            <button
              className={`btn btn-sm ${filterType === "request" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterType("request")}
            >
              الطلبات
            </button>
            <button
              className={`btn btn-sm ${filterType === "bed" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterType("bed")}
            >
              الأسرّة
            </button>
            <button
              className={`btn btn-sm ${filterType === "hospital" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterType("hospital")}
            >
              المستشفيات
            </button>
            <button
              className={`btn btn-sm ${filterType === "account" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterType("account")}
            >
              الحسابات
            </button>
          </div>
        </div>
      </div>

      {/* Activities Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table align-middle">
            <thead>
              <tr>
                <th style={{ width: "160px" }}>نوع العملية</th>
                <th>بيان النشاط والتدقيق</th>
                <th style={{ width: "180px" }}>التوقيت</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="text-center py-5 text-muted">
                    <i className="bi bi-journal-x fs-2 d-block mb-2 text-muted" />
                    لا توجد سجلات مطابقة لمعايير البحث
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const meta = getTypeMeta(item.type);
                  return (
                    <tr key={item.id}>
                      <td>
                        <span className={`badge ${meta.bg} ${meta.color} px-2 py-1 d-inline-flex align-items-center gap-1`}>
                          <i className={`bi ${meta.icon}`} />
                          <span>{meta.label}</span>
                        </span>
                      </td>
                      <td>
                        <div className="fw-semibold text-dark fs-6">{item.text}</div>
                        <small className="text-muted">المعرف: {item.id}</small>
                      </td>
                      <td>
                        <span className="text-muted fs-sm">
                          <i className="bi bi-clock me-1 ms-1" />
                          {item.time || "الآن"}
                        </span>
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
