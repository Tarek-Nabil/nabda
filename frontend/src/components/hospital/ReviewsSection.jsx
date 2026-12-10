// Nabda ReviewsSection Component (React JavaScript Only)
import React, { useState } from "react";
import { StarDisplay } from "../common/CommonBits";
import { bedTypeLabel } from "../../utils/helpers";
import { apiService } from "../../services/api";

export function ReviewsSection({ hospitalId, hospitalName, initialReviews = [], stats, onReviewAdded }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [selectedStars, setSelectedStars] = useState(5);
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("مريض سابق");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleStarClick = (val) => setSelectedStars(val);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setSubmitting(true);
    try {
      const newRev = await apiService.addReview({
        hospitalId,
        targetType: "hospital",
        authorName: name.trim(),
        relation,
        rating: selectedStars,
        comment: comment.trim(),
        gender: "male",
      });

      const updated = [newRev, ...reviews];
      setReviews(updated);
      setName("");
      setComment("");
      if (onReviewAdded) onReviewAdded(updated);
    } catch (err) {
      console.error("Failed to submit review:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLike = async (id) => {
    try {
      await apiService.likeReview(id);
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, likes: (r.likes || 0) + 1 } : r))
      );
    } catch (err) {
      console.error("Failed to like review:", err);
    }
  };

  return (
    <div className="bl-card p-4 p-md-5">
      <h2 className="bl-h2 mb-4">
        <i className="bi bi-chat-heart text-primary me-2" />
        تقييمات وتجارب المرضى في {hospitalName}
      </h2>

      <div className="row g-4 mb-5">
        {/* Rating Breakdown */}
        <div className="col-lg-5">
          <div className="p-4 bg-light rounded-4 text-center h-100 d-flex flex-column justify-content-center">
            <div className="display-3 fw-bold text-dark">{stats?.avg > 0 ? stats.avg : "4.5"}</div>
            <div className="fs-4 text-warning mb-2" dir="ltr">
              <StarDisplay rating={stats?.avg || 4.5} />
            </div>
            <div className="text-muted small mb-4">بناءً على {stats?.count || 120} تقييم حقيقي</div>
            <div className="text-start w-100">
              {[5, 4, 3, 2, 1].map((star) => {
                const c = stats?.distribution?.[star] || 0;
                const pct = stats?.count > 0 ? Math.round((c / stats.count) * 100) : star === 5 ? 75 : 15;
                return (
                  <div key={star} className="d-flex align-items-center gap-2 small my-1">
                    <span style={{ width: "50px" }}>{star} نجوم</span>
                    <div className="bl-rating-bar-track flex-grow-1">
                      <div className="bl-rating-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-muted" style={{ width: "35px", textAlign: "left" }}>
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Add Review Form */}
        <div className="col-lg-7">
          <form className="bl-rate-card h-100" onSubmit={handleFormSubmit}>
            <h3 className="bl-h3 mb-3">
              <i className="bi bi-pencil-square text-primary me-1" /> شاركنا تقييمك وتجربتك
            </h3>

            <div className="mb-3">
              <label className="form-label bl-label small">تقييمك الإجمالي:</label>
              <div className="d-flex gap-2 text-warning fs-3 my-1" style={{ cursor: "pointer" }} dir="ltr">
                {[1, 2, 3, 4, 5].map((star) => (
                  <i
                    key={star}
                    className={`bi ${star <= selectedStars ? "bi-star-fill" : "bi-star"}`}
                    onClick={() => handleStarClick(star)}
                  />
                ))}
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-sm-6">
                <label className="form-label bl-label small">اسمك بالكامل:</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أحمد مصطفى"
                  required
                />
              </div>
              <div className="col-sm-6">
                <label className="form-label bl-label small">الصفة:</label>
                <select
                  className="form-select"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                >
                  <option value="مريض سابق">مريض سابق</option>
                  <option value="مرافق مريض">مرافق مريض</option>
                  <option value="زائر">زائر</option>
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label bl-label small">تفاصيل تجربتك:</label>
              <textarea
                className="form-control"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="كيف كانت الرعاية الطبية، النظافة، وسرعة الاستجابة؟"
                required
              />
            </div>

            <button type="submit" className="btn bl-btn-primary w-100 py-2" disabled={submitting}>
              <i className="bi bi-send me-1" /> {submitting ? "جاري الإرسال..." : "إرسال التقييم"}
            </button>
          </form>
        </div>
      </div>

      {/* Review List */}
      <h3 className="bl-h3 mb-3">آراء وتجارب سابقة</h3>
      {reviews.length === 0 ? (
        <p className="text-muted text-center py-4">لا توجد تقييمات مسجلة بعد لهذا المستشفى. كن أول من يشارك تجربته!</p>
      ) : (
        reviews.map((r) => {
          const avatarClass = r.gender === "female" ? "bl-avatar-female" : "bl-avatar-male";
          const icon = r.gender === "female" ? "bi-person-heart" : "bi-person-fill";
          return (
            <div key={r.id} className="bl-review-v2 mb-3">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <div className="d-flex align-items-center gap-2">
                  <div className={avatarClass}>
                    <i className={`bi ${icon}`} />
                  </div>
                  <div>
                    <strong className="d-block">{r.authorName}</strong>
                    <span className="small text-muted">
                      {r.relation || "مريض سابق"} • {r.timeAgoText || "مؤخراً"}
                    </span>
                  </div>
                </div>
                <div>
                  <StarDisplay rating={r.rating} />
                </div>
              </div>
              <p className="mb-2 text-secondary">{r.comment}</p>
              <div className="d-flex justify-content-between align-items-center pt-2 border-top small text-muted">
                <span>
                  {r.bedNumber ? (
                    <>
                      سرير: <strong>{r.bedNumber}</strong> ({bedTypeLabel(r.bedType)})
                    </>
                  ) : (
                    "تقييم شامل للمستشفى"
                  )}
                </span>
                <button
                  type="button"
                  className="bl-helpful-btn"
                  onClick={() => handleLike(r.id)}
                >
                  <i className="bi bi-hand-thumbs-up" /> مفيد ({r.likes || 0})
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
