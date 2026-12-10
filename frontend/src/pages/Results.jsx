// Nabda Results Page (React JavaScript Only)
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { HospitalCard } from "../components/hospital/HospitalCard";
import { DemoBadge } from "../components/common/CommonBits";
import { bedTypeLabel } from "../utils/helpers";
import { DEFAULT_FILTERS, EQUIPMENT_OPTIONS } from "../utils/constants";
import { apiService } from "../services/api";
import { subscribeDataChange } from "../services/storage";

export function Results() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const filters = {
    area: searchParams.get("area") || DEFAULT_FILTERS.area,
    type: searchParams.get("type") || DEFAULT_FILTERS.type,
    sort: searchParams.get("sort") || "near",
  };
  for (const eq of EQUIPMENT_OPTIONS) {
    filters[eq.key] = searchParams.get(eq.key) === "true";
  }

  const fetchResults = (isMounted = true, showSpinner = true) => {
    if (showSpinner) setLoading(true);
    apiService
      .searchBeds(filters)
      .then((data) => {
        if (isMounted) {
          setResults(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to search beds:", err);
        if (isMounted) setLoading(false);
      });
  };

  useEffect(() => {
    let isMounted = true;
    fetchResults(isMounted, true);

    const unsubscribe = subscribeDataChange(() => {
      if (isMounted) {
        fetchResults(isMounted, false);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [searchParams]);

  const handleSortChange = (newSort) => {
    const next = new URLSearchParams(searchParams);
    next.set("sort", newSort);
    setSearchParams(next);
  };

  const eqText =
    EQUIPMENT_OPTIONS.filter((eq) => filters[eq.key])
      .map((eq) => eq.label)
      .join("، ") || "بدون تحديد";

  const modifySearchUrl = `/search?${searchParams.toString()}`;

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
        <h1 className="bl-h1 bl-h1-sm mb-0">المستشفيات المناسبة لبحثك</h1>
        <DemoBadge />
      </div>
      <p className="bl-muted">
        <i className="bi bi-info-circle" /> لم يتم تأكيد توافر الأسرة بشكل نهائي من المستشفيات قبل التواصل.
      </p>

      {/* Filter summary chips */}
      <div className="bl-card p-3 mb-4 d-flex flex-wrap align-items-center gap-2">
        <span className="bl-chip">
          <i className="bi bi-geo-alt" /> {filters.area === "all" ? "جميع المناطق" : filters.area}
        </span>
        <span className="bl-chip">
          <i className="bi bi-hospital" /> {bedTypeLabel(filters.type)}
        </span>
        <span className="bl-chip">
          <i className="bi bi-lungs" /> {eqText}
        </span>
        <Link to={modifySearchUrl} className="btn bl-btn-outline btn-sm ms-auto">
          <i className="bi bi-pencil" /> تعديل البحث
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">جاري التحميل...</span>
          </div>
          <p className="text-muted mt-2">جاري فحص توافر الأسرة في مستشفيات المنيا...</p>
        </div>
      ) : results.length === 0 ? (
        <div className="bl-card bl-empty text-center p-5">
          <span className="bl-icon bl-icon-lg mx-auto mb-3">
            <i className="bi bi-search-heart" />
          </span>
          <h2 className="bl-h2 mt-3">لم نجد مستشفيات توفر هذا النوع من الأسرة.</h2>
          <p className="bl-muted">جرّب اختيار منطقة أخرى أو نوع سرير آخر يتناسب مع احتياج المريض.</p>
          <Link to={modifySearchUrl} className="btn bl-btn-primary btn-lg">
            تعديل البحث
          </Link>
        </div>
      ) : (
        <>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <strong>{results.length} مستشفى توفر هذا السرير</strong>
            <div className="d-flex align-items-center gap-2">
              <label htmlFor="sortSelect" className="small bl-muted mb-0">
                ترتيب:
              </label>
              <select
                id="sortSelect"
                className="form-select form-select-sm w-auto"
                value={filters.sort}
                onChange={(e) => handleSortChange(e.target.value)}
              >
                <option value="near">الأقرب أولًا (حسب المنطقة — تقريبي)</option>
                <option value="beds">الأكثر في عدد الأسرة المتاحة</option>
              </select>
            </div>
          </div>
          <p className="small bl-muted">يتم الترتيب حسب المنطقة وعدد الأسرة المتاحة في الوقت الحالي.</p>
          <div className="row g-4">
            {results.map((r) => (
              <div className="col-md-6 col-xl-4" key={r.hospital.id}>
                <HospitalCard result={r} filters={filters} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
