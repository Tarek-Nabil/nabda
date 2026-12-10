// Nabda Super Admin Login Page
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { useAuth } from "../../../context/AuthContext";
import { IMAGES } from "../../../utils/constants";

export function AdminLogin() {
  const navigate = useNavigate();
  const { setActiveRole } = usePlatform();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@nabda.eg");
  const [password, setPassword] = useState("Admin@123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("يرجى كتابة البريد الإلكتروني للمشرف");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      setActiveRole("SUPER_ADMIN");
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "فشل تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async () => {
    setLoading(true);
    setError("");
    try {
      await login("admin@nabda.eg", "Admin@123");
      setActiveRole("SUPER_ADMIN");
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "فشل الدخول السريع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-light p-3" dir="rtl">
      <div className="card shadow-sm border-0 rounded-4 p-4 p-md-5" style={{ maxWidth: "460px", width: "100%" }}>
        <div className="text-center mb-4">
          <div
            className="d-inline-block mb-3"
            style={{ width: "120px", height: "105px" }}
          >
            <img
              src={IMAGES.logo}
              alt="شعار نبضة الرسمي"
              style={{ width: "100%", height: "100%", objectFit: "contain" }}
            />
          </div>
          <h2 className="fw-bold mb-1">بوابة الإشراف العام</h2>
          <p className="text-muted small">تسجيل دخول المشرف المركزي لمنظومة نبضة</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label fw-bold small text-muted">البريد الإلكتروني الإشرافي</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-start-0 text-muted">
                <i className="bi bi-envelope" />
              </span>
              <input
                type="email"
                className="form-control border-end-0"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nabda.eg"
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-bold small text-muted">كلمة المرور</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-start-0 text-muted">
                <i className="bi bi-key" />
              </span>
              <input
                type="password"
                className="form-control border-end-0"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100 py-2 fw-bold mb-3" disabled={loading}>
            {loading ? "جاري التحقق..." : "تسجيل الدخول إلى لوحة المشرف"}
          </button>

          <button
            type="button"
            className="btn btn-outline-success w-100 py-2 fw-bold small d-flex align-items-center justify-content-center gap-2"
            onClick={handleQuickLogin}
          >
            <i className="bi bi-lightning-fill text-warning" />
            <span>دخول تجريبي سريع (Super Admin Demo)</span>
          </button>
        </form>

        <div className="mt-4 pt-3 border-top text-center d-flex justify-content-between text-muted small">
          <Link to="/hospital/login" className="text-decoration-none">
            <i className="bi bi-hospital me-1" /> بوابة المستشفيات
          </Link>
          <Link to="/" className="text-decoration-none">
            <i className="bi bi-globe me-1" /> موقع المرضى
          </Link>
        </div>
      </div>
    </div>
  );
}
