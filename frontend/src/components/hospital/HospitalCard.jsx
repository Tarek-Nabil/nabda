// Nabda HospitalCard Component (React JavaScript Only)
import React from "react";
import { Link } from "react-router-dom";
import { StatusBadge, RatingChip } from "../common/CommonBits";
import { bedTypeLabel, timeAgo } from "../../utils/helpers";
import { IMAGES, EQUIPMENT_OPTIONS } from "../../utils/constants";

export function HospitalCard({ result, filters }) {
  const h = result.hospital;
  const full = result.status === "full";

  const detailParams = new URLSearchParams({
    type: filters.type,
    area: filters.area,
  });
  for (const eq of EQUIPMENT_OPTIONS) {
    if (filters[eq.key]) detailParams.set(eq.key, "true");
  }

  const detailsUrl = `/hospital/${h.id}?${detailParams.toString()}`;
  const bookUrl = `/book/${h.id}?type=${filters.type}`;

  const eqMap = result.equipmentMap || {
    oxygen: result.hasOxygen,
    ventilator: result.hasVentilator,
  };
  const availableEquipment = EQUIPMENT_OPTIONS.filter((eq) => eqMap[eq.key]);

  return (
    <article className={`bl-card bl-hcard h-100 ${full ? "is-full" : ""}`}>
      <div className="bl-hcard-img">
        <img src={h.image || IMAGES.h1} alt={h.name} loading="lazy" width={992} height={672} />
        <span className="bl-img-note">صورة توضيحية — ليست صورة المستشفى</span>
        <div className="bl-hcard-status">
          <StatusBadge status={result.status} />
        </div>
      </div>
      <div className="p-4 d-flex flex-column gap-3 flex-grow-1">
        <div>
          <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
            <h3 className="bl-h3 mb-0">{h.name}</h3>
            {result.rating && <RatingChip rating={result.rating.avg} count={result.rating.count} size="sm" />}
          </div>
          <div className="bl-muted small">
            <i className="bi bi-geo-alt" /> {h.area}{" "}
            <span className="bl-unverified">(المنطقة والعنوان غير مُتحقق منهما)</span>
          </div>
        </div>
        <div className="row g-2 small">
          <div className="col-6">
            <div className="bl-stat">
              <span>نوع السرير</span>
              <strong>{bedTypeLabel(filters.type)}</strong>
            </div>
          </div>
          <div className="col-6">
            <div className="bl-stat">
              <span>أسرة متاحة (تجريبي)</span>
              <strong>{result.available}</strong>
            </div>
          </div>
          <div className="col-6">
            <div className="bl-stat">
              <span>التجهيزات المتوفرة</span>
              <strong>
                {availableEquipment.length > 0
                  ? `${availableEquipment.length} تجهيزات طبية`
                  : "أساسي"}
              </strong>
            </div>
          </div>
          <div className="col-6">
            <div className="bl-stat">
              <span>آخر تحديث</span>
              <strong>{timeAgo(h.minutesAgo)}</strong>
            </div>
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2 small">
          <span className={result.hasOxygen ? "bl-eq-yes" : "bl-eq-no"}>
            <i className={`bi ${result.hasOxygen ? "bi-check2" : "bi-x"}`} /> أكسجين
          </span>
          <span className={result.hasVentilator ? "bl-eq-yes" : "bl-eq-no"}>
            <i className={`bi ${result.hasVentilator ? "bi-check2" : "bi-x"}`} /> تنفس صناعي
          </span>
          {availableEquipment
            .filter((eq) => eq.key !== "oxygen" && eq.key !== "ventilator")
            .map((eq) => (
              <span key={eq.key} className="bl-eq-yes">
                <i className="bi bi-check2" /> {eq.label}
              </span>
            ))}
        </div>
        {full && (
          <div className="bl-full-note small">
            <i className="bi bi-info-circle" /> لا توجد أسرة مطابقة متاحة حاليًا في البيانات التجريبية، لذا لا يمكن طلب الحجز.
          </div>
        )}
        {result.status === "pending" && (
          <div className="bl-muted small">
            <i className="bi bi-clock-history" /> بيانات التوافر قديمة وغير مؤكدة.
          </div>
        )}
        <div className="d-flex gap-2 mt-auto pt-2">
          <Link to={detailsUrl} className="btn bl-btn-outline flex-fill">
            التفاصيل
          </Link>
          {full ? (
            <button className="btn bl-btn-primary flex-fill" disabled>
              اطلب حجز سرير
            </button>
          ) : (
            <Link to={bookUrl} className="btn bl-btn-primary flex-fill">
              اطلب حجز سرير
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
