// Nabda Hospital Portal Login Page
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { useAuth } from "../../../context/AuthContext";
import { IMAGES } from "../../../utils/constants";

export function HospitalLogin() {
  const navigate = useNavigate();
  const { hospitals, setActiveHospitalId, setActiveRole } = usePlatform();
  const { login } = useAuth();

  const [selectedHospId, setSelectedHospId] = useState(hospitals[0]?.id || "minya-intl");
  const [email, setEmail] = useState("staff@hospital.eg");
  const [password, setPassword] = useState("Staff@123");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await login(email, password);
      const userHospId = res.user?.hospitalId || selectedHospId;
      setActiveHospitalId(userHospId);
      setActiveRole(res.user?.role || "HOSPITAL_STAFF");
      navigate("/hospital/dashboard");
    } catch (err) {
      setError(err.message || "فشل تسجيل الدخول");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickEnter = async (hospId, quickRole = "HOSPITAL_STAFF") => {
    setLoading(true);
    setError("");
    try {
      const quickEmail = quickRole === "HOSPITAL_MANAGER" ? "manager@hospital.eg" : "staff@hospital.eg";
      await login(quickEmail, "Staff@123");
      setActiveHospitalId(hospId);
      setActiveRole(quickRole);
      navigate("/hospital/dashboard");
    } catch (err) {
      setError(err.message || "فشل الدخول السريع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center bg-light p-3" dir="rtl">
      <div className="card shadow-sm border-0 rounded-4 p-4 p-md-5" style={{ maxWidth: "480px", width: "100%" }}>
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
          <h2 className="fw-bold mb-1">بوابة الكوادر والمستشفيات</h2>
          <p className="text-muted small">تسجيل دخول طاقم إدارة الأسرّة والرعاية الحرجة</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label fw-bold small text-muted">المستشفى التابع له الكادر</label>
            <select
              className="form-select form-select-lg fs-6"
              value={selectedHospId}
              onChange={(e) => setSelectedHospId(e.target.value)}
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} — ({h.area})
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold small text-muted">البريد الإلكتروني للعمل</label>
            <div className="input-group">
              <span className="input-group-text bg-white border-start-0 text-muted">
                <i className="bi bi-envelope" />
              </span>
              <input
                type="email"
                className="form-control border-end-0"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@hospital.eg"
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
            {loading ? "جاري الدخول..." : "الدخول إلى لوحة المستشفى"}
          </button>
        </form>

        {/* Quick Demo Hospital Selector */}
        <div className="mt-2 p-3 bg-light rounded-3">
          <small className="fw-bold d-block text-muted mb-2">الدخول السريع لأحد المستشفيات (اختبار العزل):</small>
          <div className="d-flex flex-wrap gap-1">
            <button
              type="button"
              className="btn btn-xs btn-outline-secondary"
              onClick={() => handleQuickEnter("minya-intl")}
            >
              المنيا الدولي
            </button>
            <button
              type="button"
              className="btn btn-xs btn-outline-secondary"
              onClick={() => handleQuickEnter("salama")}
            >
              السلامة
            </button>
            <button
              type="button"
              className="btn btn-xs btn-outline-secondary"
              onClick={() => handleQuickEnter("safwa")}
            >
              الصفوة (ملوي)
            </button>
            <button
              type="button"
              className="btn btn-xs btn-outline-secondary"
              onClick={() => handleQuickEnter("omar")}
            >
              عمر بن الخطاب
            </button>
          </div>
        </div>

        <div className="mt-4 pt-3 border-top text-center d-flex justify-content-between text-muted small">
          <Link to="/admin/login" className="text-decoration-none">
            <i className="bi bi-shield-lock me-1" /> بوابة المشرف العام
          </Link>
          <Link to="/" className="text-decoration-none">
            <i className="bi bi-globe me-1" /> موقع المرضى
          </Link>
        </div>
      </div>
    </div>
  );
}
