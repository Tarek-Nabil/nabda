// Nabda Profile Modal (React JavaScript Only)
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useNabda } from "../../context/NabdaContext";
import { useAuth } from "../../context/AuthContext";

export function ProfileModal() {
  const { profileModalOpen, setProfileModalOpen } = useNabda();
  const { user, login, logout } = useAuth();
  const [email, setEmail] = useState("staff@minya.eg");
  const [password, setPassword] = useState("password123");
  const [loginError, setLoginError] = useState("");

  if (!profileModalOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      await login(email, password);
    } catch (err) {
      setLoginError(err.message || "فشل تسجيل الدخول");
    }
  };

  return (
    <div
      className="modal show d-block"
      tabIndex={-1}
      style={{ backgroundColor: "rgba(24, 59, 58, 0.6)", backdropFilter: "blur(4px)", zIndex: 1060 }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 rounded-4 shadow-lg overflow-hidden">
          <div className="modal-header border-bottom px-4 py-3 bg-light d-flex justify-content-between align-items-center">
            <h5 className="modal-title fw-bold mb-0">
              <i className="bi bi-person-circle text-primary me-2" />
              {user ? "بيانات الحساب والطاقم" : "حساب المستخدم والدخول"}
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="إغلاق"
              onClick={() => setProfileModalOpen(false)}
            />
          </div>

          <div className="modal-body p-4 text-center">
            <div
              className="mx-auto mb-3 text-white rounded-circle d-grid"
              style={{
                width: "64px",
                height: "64px",
                background: user ? "var(--bl-primary)" : "#6c757d",
                placeItems: "center",
                fontSize: "1.8rem",
              }}
            >
              <i className="bi bi-person-fill" />
            </div>

            {user ? (
              <>
                <h5 className="fw-bold mb-1">{user.name}</h5>
                <p className="text-muted small mb-3">{user.email}</p>
                <div className="p-3 bg-light rounded-3 text-start mb-3 small">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">الدور والصلاحية:</span>
                    <span className="badge bg-success">{user.role}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">المستشفى المرتبط:</span>
                    <span className="fw-bold text-dark">{user.hospitalId || "جميع المستشفيات (مشرف)"}</span>
                  </div>
                </div>
                <div className="d-flex gap-2">
                  <Link
                    to="/dashboard"
                    className="btn bl-btn-primary flex-fill"
                    onClick={() => setProfileModalOpen(false)}
                  >
                    لوحة التحكم
                  </Link>
                  <button type="button" className="btn bl-btn-danger flex-fill" onClick={logout}>
                    تسجيل الخروج
                  </button>
                </div>
              </>
            ) : (
              <>
                <h5 className="fw-bold mb-1">مرحباً بك في منصة نبضة</h5>
                <p className="text-muted small mb-3">
                  يمكن للمواطنين البحث والحجز مباشرة. تسجيل الدخول مخصص لأطقم المستشفيات وإدارتها.
                </p>

                <form onSubmit={handleLoginSubmit} className="text-start">
                  {loginError && <div className="alert alert-danger py-2 small">{loginError}</div>}
                  <div className="mb-2">
                    <label className="form-label small fw-bold">البريد الإلكتروني المهني:</label>
                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-bold">كلمة المرور:</label>
                    <input
                      type="password"
                      className="form-control"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn bl-btn-primary w-100 py-2">
                    <i className="bi bi-box-arrow-in-right me-1" /> تسجيل الدخول لطاقم المستشفى
                  </button>
                  <p className="text-muted small mt-2 text-center mb-0">
                    بيانات تجريبية سريعة: <code>staff@minya.eg</code> / <code>password123</code>
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
