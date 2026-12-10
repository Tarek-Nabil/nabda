// Nabda Super Admin - Hospital Accounts Management
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";

export function AdminAccounts() {
  const { accounts, hospitals, addAccount, toggleAccountStatus } = usePlatform();
  const [showAddModal, setShowAddModal] = useState(false);

  // New Account Form State
  const [hospitalId, setHospitalId] = useState(hospitals[0]?.id || "");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("قسم الطوارئ والرعاية الحرجة");
  const [role, setRole] = useState("HOSPITAL_STAFF");
  const [status, setStatus] = useState("active");
  const [tempPassword, setTempPassword] = useState("TempPass#2026");

  const handleCreateAccount = (e) => {
    e.preventDefault();
    if (!ownerName || !email) return;

    addAccount({
      hospitalId: role === "SUPER_ADMIN" ? null : hospitalId,
      ownerName: ownerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department: department.trim(),
      role,
      status,
      tempPasswordPlaceholder: tempPassword,
    });

    setShowAddModal(false);
    setOwnerName("");
    setEmail("");
    setPhone("");
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">إدارة حسابات الكوادر والمشرفين</h2>
          <p className="text-muted small mb-0">
            تجهيز وإدارة حسابات الكوادر الطبية والمشرفين بالمستشفيات مع تعيين الصلاحيات (RBAC)
          </p>
        </div>
        <button
          className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
          onClick={() => setShowAddModal(true)}
        >
          <i className="bi bi-person-plus-fill" />
          <span>إعداد حساب جديد</span>
        </button>
      </div>

      {/* Security Note Banner */}
      <div className="alert alert-info border-info-subtle d-flex align-items-center gap-3 p-3 mb-4 rounded-3">
        <i className="bi bi-info-circle-fill fs-3 text-info" />
        <div className="small">
          <strong className="d-block mb-1">ملاحظة أمنية معمارية (Frontend Prototype Notice):</strong>
          هذه الواجهة مخصصة لتجهيز وتنسيق حسابات الكوادر الطبية للمستشفيات قبل إطلاق الخادم الخلفي.
          لا يتم تخزين كلمات مرور حقيقية في المتصفح، وسيتم استبدال الرموز المؤقتة بمصادقة مشفرة (Bcrypt + JWT) في مرحلة الـ Backend.
        </div>
      </div>

      {/* Accounts Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table">
            <thead>
              <tr>
                <th>اسم المسؤول</th>
                <th>المستشفى التابع له</th>
                <th>الدور / الصلاحية</th>
                <th>بيانات التواصل</th>
                <th>كلمة المرور المؤقتة</th>
                <th>الحالة</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => {
                const hosp = hospitals.find((h) => h.id === acc.hospitalId);
                const roleLabels = {
                  SUPER_ADMIN: ["مشرف عام مركزي", "bg-dark text-white"],
                  HOSPITAL_ADMIN: ["مدير مستشفى", "bg-primary text-white"],
                  HOSPITAL_STAFF: ["طاقم طبي / استقبال", "bg-mint text-primary-dark border"],
                };
                const [roleText, roleCls] = roleLabels[acc.role] || ["طاقم", "bg-light"];

                return (
                  <tr key={acc.id}>
                    <td>
                      <div className="fw-bold text-dark">{acc.ownerName}</div>
                      <small className="text-muted">{acc.department || "كادر طبي"}</small>
                    </td>
                    <td>
                      {acc.role === "SUPER_ADMIN" ? (
                        <span className="badge bg-secondary-subtle text-secondary border">
                          كافة الصروح (منظومة نبضة)
                        </span>
                      ) : (
                        <div>
                          <span className="fw-semibold text-primary">{hosp?.name || "غير محدد"}</span>
                          <small className="text-muted d-block">{hosp?.area}</small>
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${roleCls} px-2 py-1`}>{roleText}</span>
                    </td>
                    <td>
                      <div className="small fw-semibold">{acc.email}</div>
                      <small className="text-muted" dir="ltr">
                        {acc.phone || "—"}
                      </small>
                    </td>
                    <td>
                      <code className="text-muted bg-light px-2 py-1 rounded">
                        {acc.tempPasswordPlaceholder || "••••••••"}
                      </code>
                    </td>
                    <td>
                      {acc.status === "active" ? (
                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                          نشط ومفعل
                        </span>
                      ) : acc.status === "pending" ? (
                        <span className="badge bg-warning-subtle text-warning border border-warning-subtle">
                          قيد المراجعة
                        </span>
                      ) : (
                        <span className="badge bg-danger-subtle text-danger border border-danger-subtle">
                          معطل
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          acc.status === "active" ? "btn-outline-danger" : "btn-outline-success"
                        }`}
                        onClick={() => toggleAccountStatus(acc.id)}
                        title="تبديل الحالة"
                      >
                        {acc.status === "active" ? "تعطيل" : "تفعيل"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">إعداد حساب كادر طبي جديد</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddModal(false)}
                />
              </div>
              <form onSubmit={handleCreateAccount}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">الدور والصلاحية</label>
                    <select
                      className="form-select"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="HOSPITAL_STAFF">طاقم أسرّة واستقبال (Hospital Staff)</option>
                      <option value="HOSPITAL_ADMIN">مدير مستشفى ومشرف الأقسام (Hospital Admin)</option>
                      <option value="SUPER_ADMIN">مشرف مركزي للمنظومة (Super Admin)</option>
                    </select>
                  </div>

                  {role !== "SUPER_ADMIN" && (
                    <div className="mb-3">
                      <label className="form-label small fw-bold">المستشفى التابع له</label>
                      <select
                        className="form-select"
                        value={hospitalId}
                        onChange={(e) => setHospitalId(e.target.value)}
                      >
                        {hospitals.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} — ({h.area})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label small fw-bold">اسم صاحب الحساب بالكامل</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="مثال: د. محمود عبد العزيز"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">البريد الإلكتروني للعمل</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. staff@hospital.eg"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-bold">رقم الهاتف</label>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="01xxxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold">القسم</label>
                      <input
                        type="text"
                        className="form-control"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">كلمة المرور المبدئية للمعاينة</label>
                    <input
                      type="text"
                      className="form-control bg-light font-monospace"
                      value={tempPassword}
                      onChange={(e) => setTempPassword(e.target.value)}
                    />
                    <small className="text-muted fs-xs">
                      سيُطلب من الكادر تغيير كلمة المرور عند أول تسجيل دخول بعد ربط الخادم.
                    </small>
                  </div>

                  <div>
                    <label className="form-label small fw-bold">حالة الحساب</label>
                    <select
                      className="form-select"
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                    >
                      <option value="active">مفعل فوري</option>
                      <option value="pending">قيد مراجعة الأوراق</option>
                    </select>
                  </div>
                </div>

                <div className="modal-footer border-top">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowAddModal(false)}
                  >
                    إلغاء
                  </button>
                  <button type="submit" className="btn btn-primary px-4 fw-bold">
                    إنشاء وتجهيز الحساب
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
