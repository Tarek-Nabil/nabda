// Nabda SearchForm Component (React JavaScript Only)
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AREAS, BED_TYPES, UNKNOWN_BED_TYPE, EQUIPMENT_OPTIONS, DEFAULT_FILTERS } from "../../utils/constants";

export function SearchForm({ initial = DEFAULT_FILTERS }) {
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, ...initial });
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({
      area: filters.area,
      type: filters.type,
      sort: filters.sort || "near",
    });
    for (const eq of EQUIPMENT_OPTIONS) {
      params.set(eq.key, Boolean(filters[eq.key]));
    }
    navigate(`/results?${params.toString()}`);
  };

  const toggleEquipment = (key) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectedEqCount = EQUIPMENT_OPTIONS.filter((eq) => filters[eq.key]).length;

  return (
    <form className="bl-card bl-search p-4 p-md-5" onSubmit={handleSubmit}>
      <h2 className="bl-h2 mb-4">ما نوع السرير الذي تحتاجه؟</h2>
      <div className="row g-4">
        {/* Area */}
        <div className="col-12 col-md-8">
          <label className="form-label bl-label" htmlFor="areaSelect">
            <i className="bi bi-geo-alt" /> المنطقة
          </label>
          <select
            id="areaSelect"
            className="form-select form-select-lg"
            value={filters.area}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
          >
            <option value="all">جميع المناطق</option>
            {AREAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        {/* Bed Types (5 Physical Types + "I don't know") */}
        <div className="col-12">
          <div className="bl-label mb-2">
            <i className="bi bi-hospital" /> نوع السرير
          </div>
          <div className="row g-2" role="radiogroup">
            {BED_TYPES.map((t) => (
              <div className="col-6 col-md-4" key={t.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={filters.type === t.id}
                  className={`bl-choice ${filters.type === t.id ? "active" : ""}`}
                  onClick={() => setFilters({ ...filters, type: t.id })}
                >
                  <i className={`bi ${t.icon}`} />
                  <span>{t.label}</span>
                </button>
              </div>
            ))}

            {/* 6th Option: I don't know the bed type */}
            <div className="col-6 col-md-4">
              <button
                type="button"
                role="radio"
                aria-checked={filters.type === UNKNOWN_BED_TYPE.id}
                className={`bl-choice bl-choice-unknown ${filters.type === UNKNOWN_BED_TYPE.id ? "active" : ""}`}
                onClick={() => setFilters({ ...filters, type: UNKNOWN_BED_TYPE.id })}
              >
                <i className={`bi ${UNKNOWN_BED_TYPE.icon}`} />
                <span>{UNKNOWN_BED_TYPE.label}</span>
                <span className="bl-choice-sub">{UNKNOWN_BED_TYPE.subLabel}</span>
              </button>
            </div>
          </div>

          {filters.type === UNKNOWN_BED_TYPE.id && (
            <div className="bl-info small mt-3 d-flex align-items-start gap-2">
              <i className="bi bi-info-circle-fill mt-1" />
              <span>
                لا تقلق — سنعرض لك جميع المستشفيات التي لديها أسرة متاحة بمختلف الأقسام، وسيقوم طاقم الاستقبال بتقييم الحالة وتوجيهك للسرير الأنسب.
              </span>
            </div>
          )}
        </div>

        {/* Expanded Equipment Checkboxes */}
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
            <div className="bl-label mb-0">
              <i className="bi bi-lungs" /> التجهيزات المطلوبة
              {selectedEqCount > 0 && (
                <span className="badge rounded-pill bg-primary ms-2" style={{ fontSize: "0.75rem" }}>
                  {selectedEqCount} محدد
                </span>
              )}
            </div>
            {selectedEqCount > 0 && (
              <button
                type="button"
                className="btn btn-link btn-sm text-decoration-none p-0 text-muted"
                onClick={() => {
                  const cleared = {};
                  for (const eq of EQUIPMENT_OPTIONS) cleared[eq.key] = false;
                  setFilters((prev) => ({ ...prev, ...cleared }));
                }}
              >
                مسح التجهيزات
              </button>
            )}
          </div>

          <div className="row g-2">
            {EQUIPMENT_OPTIONS.map((eq) => {
              const checked = Boolean(filters[eq.key]);
              return (
                <div className="col-6 col-sm-4 col-lg-3" key={eq.key}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    className={`bl-eq-choice ${checked ? "active" : ""}`}
                    onClick={() => toggleEquipment(eq.key)}
                  >
                    <i className={`bi ${eq.icon} bl-eq-icon`} />
                    <span className="flex-grow-1">{eq.label}</span>
                    <span className="bl-eq-check">
                      <i className="bi bi-check-lg" />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <button type="submit" className="btn bl-btn-primary btn-lg w-100 mt-4 py-3">
        <i className="bi bi-search" /> اعرض المستشفيات المتاحة
      </button>
      <p className="bl-muted small mt-3 mb-1">
        <i className="bi bi-person-check" /> لا تحتاج إلى إنشاء حساب للبحث عن سرير.
      </p>
      <p className="bl-muted small mb-0">
        <i className="bi bi-info-circle" /> هذا نموذج تجريبي مخصص لمحافظة المنيا. البيانات المعروضة لغرض المحاكاة.
      </p>
    </form>
  );
}
