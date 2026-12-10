// Nabda HospitalDetails Page (React JavaScript Only)
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { StatusBadge, StarDisplay } from "../components/common/CommonBits";
import { ReviewsSection } from "../components/hospital/ReviewsSection";
import { bedTypeLabel } from "../utils/helpers";
import { IMAGES, EQUIPMENT_OPTIONS } from "../utils/constants";
import { apiService } from "../services/api";
import { subscribeDataChange } from "../services/storage";

export function HospitalDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [hospitalData, setHospitalData] = useState(null);
  const [loading, setLoading] = useState(true);

  const selectedType = searchParams.get("type") || "icu";

  const loadDetails = (isMounted = true) => {
    apiService
      .getHospitalDetails(id)
      .then((data) => {
        if (isMounted) {
          setHospitalData(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch hospital details:", err);
        if (isMounted) setLoading(false);
      });
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    loadDetails(isMounted);

    const unsubscribe = subscribeDataChange(() => {
      if (isMounted) {
        loadDetails(isMounted);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-2">جاري استرجاع بيانات المستشفى والأسرة...</p>
      </div>
    );
  }

  if (!hospitalData) {
    return (
      <div className="container py-5 text-center">
        <h2>لم يتم العثور على المستشفى المطلوب</h2>
        <Link to="/results" className="btn bl-btn-primary mt-3">
          العودة للنتائج
        </Link>
      </div>
    );
  }

  const { beds = [], reviews = [], stats } = hospitalData;

  const isUnknownType = selectedType === "unknown" || selectedType === "all";
  const matchingBeds = beds.filter((b) => (isUnknownType || b.type === selectedType) && b.status === "available");
  const availableCount = matchingBeds.length;
  let status = "available";
  if (availableCount === 0) status = "full";
  else if (hospitalData.stale) status = "pending";
  else if (availableCount === 1) status = "one";

  const bookUrl = `/book/${hospitalData.id}?type=${selectedType}`;

  return (
    <div className="container py-4">
      {/* Back to results button */}
      <div className="mb-3">
        <Link to={`/results?${searchParams.toString()}`} className="bl-back text-decoration-none">
          <i className="bi bi-arrow-right" /> العودة إلى النتائج
        </Link>
      </div>

      {hospitalData.status === "inactive" && (
        <div className="alert alert-warning py-3 mb-4 d-flex align-items-center gap-2 shadow-sm">
          <i className="bi bi-exclamation-triangle-fill fs-4 text-warning" />
          <div>
            <strong>تنبيه إداري:</strong> هذا الصرح الطبي معطل حالياً من قِبل إدارة المنصة ولا يستقبل طلبات حجز جديدة عبر البوابة العامة.
          </div>
        </div>
      )}

      {/* Hospital Banner Hero */}
      <div className="bl-nabda-hero p-4 p-md-5 mb-5 bl-fade">
        <div className="row g-4 align-items-center">
          <div className="col-lg-7 order-lg-1">
            <h1 className="bl-nabda-hero-title mb-2">{hospitalData.name}</h1>
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="d-flex gap-1 text-warning fs-5" dir="ltr">
                <StarDisplay rating={stats?.avg || 4.5} />
              </div>
              <span className="bl-nabda-hero-rating">
                {stats?.avg > 0 ? stats.avg.toFixed(1) : "4.5"}/5 ({stats?.count || 120} تقييم)
              </span>
            </div>
            <p className="bl-nabda-hero-desc mb-3">
              {hospitalData.description ||
                "نحن نؤمن بأن رعايتك الصحية هي أولويتنا، ونلتزم بتقديم أفضل الخدمات الطبية بأعلى معايير الجودة والأمان في المنيا."}
            </p>
            <div className="d-flex flex-wrap align-items-center gap-2 pt-2">
              <StatusBadge status={hospitalData.status === "inactive" ? "full" : status} />
              {hospitalData.status === "inactive" ? (
                <span className="badge bg-warning text-dark py-2 px-3 rounded-pill">
                  <i className="bi bi-pause-circle me-1" /> المستشفى معطل حالياً
                </span>
              ) : status !== "full" ? (
                <Link to={bookUrl} className="btn bl-btn-primary btn-sm px-3 rounded-pill">
                  <i className="bi bi-bookmark-plus me-1" /> اطلب حجز سرير الآن
                </Link>
              ) : (
                <span className="badge bg-secondary rounded-pill">لا توجد أسرة شاغرة حالياً</span>
              )}
            </div>
          </div>
          <div className="col-lg-5 order-lg-2">
            <div className="bl-nabda-hero-img-wrap">
              <img
                src={hospitalData.image || IMAGES.h1}
                alt={hospitalData.name}
                width={800}
                height={500}
                className="img-fluid"
              />
              <span className="bl-img-note">صورة توضيحية</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews & Patient Feedback */}
      <div className="mb-5">
        <ReviewsSection
          hospitalId={hospitalData.id}
          hospitalName={hospitalData.name}
          initialReviews={reviews}
          stats={stats}
          onReviewAdded={(newReviews) => {
            setHospitalData((prev) => ({ ...prev, reviews: newReviews }));
          }}
        />
      </div>

      {/* Bed Inventory Table */}
      <div className="bl-card p-4 p-md-5">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h3 className="bl-h3 mb-1">
              <i className="bi bi-hospital text-primary me-2" />
              الأسرة المتوفرة فعلياً في {hospitalData.name}
            </h3>
            <p className="bl-muted small mb-0">بيانات تجريبية تحاكي نظام التتبع اللحظي للأسرة بالمستشفى.</p>
          </div>
          {hospitalData.status === "inactive" ? (
            <span className="badge bg-secondary p-2">الحجز غير متاح (المستشفى معطل)</span>
          ) : (
            <Link to={bookUrl} className="btn bl-btn-primary">
              <i className="bi bi-bookmark-plus me-1" /> اطلب حجز سرير
            </Link>
          )}
        </div>

        <div className="table-responsive">
          <table className="table bl-table align-middle mb-0">
            <thead>
              <tr>
                <th>رقم السرير</th>
                <th>نوع السرير</th>
                <th>التجهيزات المتوفرة</th>
                <th>الحالة اللحظية</th>
              </tr>
            </thead>
            <tbody>
              {beds.map((b) => {
                const bedEquipments = EQUIPMENT_OPTIONS.filter((eq) => b[eq.key]);
                return (
                  <tr key={b.id || b.number}>
                    <td>
                      <strong>{b.number}</strong>
                    </td>
                    <td>{bedTypeLabel(b.type)}</td>
                    <td>
                      <div className="d-flex flex-wrap gap-2 small">
                        {bedEquipments.length > 0 ? (
                          bedEquipments.map((eq) => (
                            <span key={eq.key} className="bl-eq-yes">
                              <i className="bi bi-check2" /> {eq.label}
                            </span>
                          ))
                        ) : (
                          <span className="text-muted">تجهيز قياسي</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={b.status === "available" ? "available" : "full"} />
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
