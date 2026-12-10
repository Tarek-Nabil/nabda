// Nabda Common Components (React JavaScript Only)
import React from "react";

export function StatusBadge({ status }) {
  const map = {
    available: ["متاح", "bl-badge-ok", "bi-check-circle-fill"],
    one: ["متاح سرير واحد", "bl-badge-warn", "bi-exclamation-circle-fill"],
    full: ["مكتمل — لا توجد أسرة متاحة", "bl-badge-full", "bi-x-circle-fill"],
    pending: ["في انتظار تأكيد المستشفى", "bl-badge-neutral", "bi-hourglass-split"],
  };
  const [label, cls, icon] = map[status] || map.pending;
  return (
    <span className={`bl-badge ${cls}`}>
      <i className={`bi ${icon}`} /> {label}
    </span>
  );
}

export function DemoBadge() {
  return (
    <span className="bl-badge bl-badge-demo">
      <i className="bi bi-flask" /> بيانات تجريبية
    </span>
  );
}

export function EmergencyNote() {
  return (
    <div className="bl-emergency">
      <i className="bi bi-telephone-fill" />
      <span>
        في الحالات الطبية المهددة للحياة، اتصل بخدمات الإسعاف فورًا (123). منصة نبضة نموذج للبحث عن الأسرة ولا تغني عن الرعاية الطبية الطارئة.
      </span>
    </div>
  );
}

export function StarDisplay({ rating, max = 5 }) {
  const rounded = Math.round((rating || 0) * 2) / 2;
  return (
    <span className="d-inline-flex align-items-center gap-1" dir="ltr">
      {Array.from({ length: max }).map((_, i) => {
        const diff = rounded - i;
        if (diff >= 1) return <i key={i} className="bi bi-star-fill bl-star" />;
        if (diff === 0.5) return <i key={i} className="bi bi-star-half bl-star" />;
        return <i key={i} className="bi bi-star bl-star-empty" />;
      })}
    </span>
  );
}

export function RatingChip({ rating, count, size = "md" }) {
  if (!rating) return null;
  return (
    <span className={`bl-rating-chip ${size === "sm" ? "bl-rating-chip-sm" : ""}`}>
      <i className="bi bi-star-fill" />
      <span>{Number(rating).toFixed(1)}</span>
      {typeof count === "number" && <span className="text-muted fw-normal">({count})</span>}
    </span>
  );
}
