// Nabda RequestTracking Page (React JavaScript Only)
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { DemoBadge } from "../components/common/CommonBits";
import { bedTypeLabel, maskPhone, formatDate } from "../utils/helpers";
import { apiService } from "../services/api";
import { subscribeDataChange } from "../services/storage";

export function RequestTracking() {
  const { ref } = useParams();
  const [searchParams] = useSearchParams();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  const isNew = searchParams.get("new") === "true";
  const sms = searchParams.get("sms");

  const loadRequest = (isMounted = true) => {
    apiService
      .getRequestByRef(ref)
      .then((data) => {
        if (isMounted) {
          setRequest(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Failed to load request:", err);
        if (isMounted) setLoading(false);
      });
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    loadRequest(isMounted);

    const unsubscribe = subscribeDataChange(() => {
      if (isMounted) {
        loadRequest(isMounted);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [ref]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-2">جاري البحث عن تفاصيل الطلب...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="container py-5 text-center">
        <div className="bl-card p-5 max-w-md mx-auto">
          <span className="bl-icon bl-icon-lg mx-auto mb-3">
            <i className="bi bi-search" />
          </span>
          <h1 className="bl-h2">لم يتم العثور على هذا الطلب</h1>
          <p className="bl-muted">
            الطلبات التجريبية محفوظة على هذا المتصفح أو ربما انتهت صلاحيتها.
          </p>
          <Link to="/" className="btn bl-btn-primary">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    );
  }

  const statusMap = {
    pending: ["في انتظار تأكيد المستشفى", "bl-badge-neutral", "bi-hourglass-split"],
    approved: ["تمت الموافقة وتخصيص السرير", "bl-badge-ok", "bi-check-circle-fill"],
    arrived: ["وصل المريض للمستشفى (قيد التسكين)", "bl-badge-info", "bi-geo-alt-fill"],
    admitted: ["تم الدخول والتسكين بالسرير", "bl-badge-ok", "bi-hospital-fill"],
    rejected: ["تم الاعتذار (محاكاة)", "bl-badge-full", "bi-x-circle-fill"],
  };
  const [label, cls, icon] = statusMap[request.status] || statusMap.pending;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-7">
          <div className="bl-card p-4 p-md-5 text-center bl-fade">
            {isNew ? (
              <>
                <span className="bl-success-ring mx-auto mb-3">
                  <i className="bi bi-check-lg" />
                </span>
                <h1 className="bl-h1 bl-h1-sm mt-2">تم إرسال طلبك بنجاح!</h1>
                <p className="bl-lead fs-6">
                  طلبك الآن في انتظار تأكيد المستشفى. إرسال الطلب لا يعني أن السرير تم حجزه بشكل نهائي.
                </p>
              </>
            ) : (
              <>
                <h1 className="bl-h2 mb-2">تفاصيل الطلب ومتابعته</h1>
                <p className="bl-muted small">
                  يمكنك متابعة حالة الطلب أو إبراز الرقم المرجعي عند الوصول إلى المستشفى.
                </p>
              </>
            )}

            <div className="bl-ref my-4" dir="ltr">
              {request.ref}
            </div>

            <div className="text-start d-grid gap-2 mb-4">
              <div className="bl-row">
                <span className="bl-muted">المستشفى</span>
                <strong>{request.hospital?.name || "مستشفى في المنيا"}</strong>
              </div>
              <div className="bl-row">
                <span className="bl-muted">نوع السرير</span>
                <strong>{bedTypeLabel(request.bedType)}</strong>
              </div>
              <div className="bl-row">
                <span className="bl-muted">الحالة</span>
                <strong>
                  <span className={`bl-badge ${cls}`}>
                    <i className={`bi ${icon}`} /> {label}
                  </span>
                </strong>
              </div>
              <div className="bl-row">
                <span className="bl-muted">اسم المريض</span>
                <strong>{request.patientName}</strong>
              </div>
              <div className="bl-row">
                <span className="bl-muted">رقم التواصل</span>
                <strong dir="ltr">{maskPhone(request.phone)}</strong>
              </div>
              <div className="bl-row">
                <span className="bl-muted">تاريخ الطلب</span>
                <strong>{formatDate(request.createdAt)}</strong>
              </div>
              {request.bedId && (
                <div className="bl-row">
                  <span className="bl-muted">السرير المخصص</span>
                  <strong className="text-success fw-bold">
                    <i className="bi bi-check-circle me-1" />
                    {request.bedId.includes(":") ? request.bedId.split(":")[1] : request.bedId}
                  </strong>
                </div>
              )}
              {request.notes && (
                <div className="bl-row">
                  <span className="bl-muted">ملاحظات</span>
                  <strong>{request.notes}</strong>
                </div>
              )}
            </div>

            {request.status === "approved" && (
              <div className="alert alert-success py-2 px-3 small text-start mb-4 d-flex align-items-center gap-2">
                <i className="bi bi-patch-check-fill fs-5 text-success" />
                <div>
                  <strong>تم تأكيد الحجز:</strong> السرير محجوز رسمياً للمريض بناءً على موافقة إدارة الصرح الطبي.
                </div>
              </div>
            )}

            {request.status === "rejected" && (
              <div className="alert alert-danger py-2 px-3 small text-start mb-4 d-flex align-items-center gap-2">
                <i className="bi bi-x-circle-fill fs-5 text-danger" />
                <div>
                  <strong>سبب الاعتذار:</strong> {request.rejectReason || "عفواً لا يتوفر سرير شاغر حالياً"}
                </div>
              </div>
            )}

            {sms && isNew && (
              <div className="bl-sms text-start mb-4">
                <div className="fw-bold mb-1">
                  <i className="bi bi-chat-dots" /> محاكاة رسالة SMS — لم يتم الإرسال الفعلي:
                </div>
                <div className="small">{sms}</div>
              </div>
            )}

            <div className="mb-4">
              <DemoBadge />
              <span className="small bl-muted ms-2">
                بيانات تجريبية لمحافظة المنيا لغرض المحاكاة.
              </span>
            </div>

            <div className="d-flex flex-wrap gap-2 justify-content-center">
              <Link to="/results" className="btn bl-btn-outline btn-lg">
                العودة إلى نتائج البحث
              </Link>
              {isNew && (
                <Link to={`/request/${request.ref}`} className="btn bl-btn-primary btn-lg">
                  تحديث الصفحة وتثبيت الحجز
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
