// Nabda Hospital Portal - Activity Audit Trail (Hospital Isolated)
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";

export function HospitalActivity() {
  const { activeHospital, activities } = usePlatform();
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = activities.filter((act) => {
    if (filterType !== "all" && act.type !== filterType) return false;
    if (searchTerm.trim() && !act.text.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case "request":
        return { icon: "bi-inbox-fill", color: "text-primary", bg: "bg-primary-subtle" };
      case "bed":
        return { icon: "bi-heart-pulse-fill", color: "text-success", bg: "bg-success-subtle" };
      case "hospital":
        return { icon: "bi-building-fill", color: "text-warning", bg: "bg-warning-subtle" };
      case "account":
        return { icon: "bi-person-badge-fill", color: "text-info", bg: "bg-info-subtle" };
      default:
        return { icon: "bi-bell-fill", color: "text-secondary", bg: "bg-secondary-subtle" };
    }
  };

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">سجل نشاط العمليات والتدقيق</h2>
          <p className="text-muted small mb-0">
            تتبع التحديثات اللحظية وحركات الأسرّة والطلبات في {activeHospital?.name}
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
                placeholder="ابحث في سجل العمليات..."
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
              className={`btn btn-sm ${filterType === "account" ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => setFilterType("account")}
            >
              الحسابات
            </button>
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="nb-card p-4 shadow-sm">
        {filtered.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-journal-x fs-2 d-block mb-2 text-muted" />
            لا توجد سجلات مطابقة لمعايير البحث
          </div>
        ) : (
          <div className="timeline">
            {filtered.map((item) => {
              const meta = getTypeIcon(item.type);
              return (
                <div
                  key={item.id}
                  className="d-flex align-items-start gap-3 p-3 mb-3 rounded-3 border bg-white shadow-sm"
                >
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center ${meta.bg} ${meta.color}`}
                    style={{ width: "42px", height: "42px", minWidth: "42px" }}
                  >
                    <i className={`bi ${meta.icon} fs-5`} />
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-bold text-dark fs-6 mb-1">{item.text}</div>
                    <div className="d-flex gap-3 text-muted fs-xs">
                      <span>
                        <i className="bi bi-clock me-1 ms-1" />
                        {item.time || "مؤخراً"}
                      </span>
                      <span>
                        <i className="bi bi-tag me-1 ms-1" />
                        نوع العملية: {item.type}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
