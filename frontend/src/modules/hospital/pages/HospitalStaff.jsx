// Nabda Hospital Portal - Staff Management (Hospital Isolated)
import React, { useState, useEffect } from "react";
import { usePlatform } from "../../../context/PlatformContext";
import { useAuth } from "../../../context/AuthContext";
import { apiService } from "../../../services/api";
import { ROLES, ROLE_LABELS, PERMISSIONS } from "../../../services/permissions";
import { Can } from "../../../components/auth/Can";

export function HospitalStaff() {
  const { activeHospital, activeHospitalId } = usePlatform();
  const { hasPermission } = useAuth();
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterRole, setFilterRole] = useState("all");

  // Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState(ROLES.HOSPITAL_STAFF);
  const [department, setDepartment] = useState("طاقم استقبال وتنسيق الطوارئ");

  useEffect(() => {
    loadStaff();
  }, [activeHospitalId]);

  const loadStaff = async () => {
    setLoading(true);
    try {
      const data = await apiService.getHospitalStaff(activeHospitalId);
      setStaffList(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    await apiService.addHospitalStaff({
      hospitalId: activeHospitalId,
      ownerName: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      role: role,
      department: department.trim(),
    });

    setShowAddModal(false);
    setName("");
    setEmail("");
    setPhone("");
    loadStaff();
  };

  const handleToggleStatus = async (id) => {
    await apiService.toggleStaffStatus(id);
    loadStaff();
  };

  const filteredStaff = staffList.filter((s) => {
    if (filterRole === "all") return true;
    return s.role === filterRole;
  });

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">كوادر وطواقم المستشفى</h2>
          <p className="text-muted small mb-0">
            إدارة حسابات الفريق الطبي والاستقبال في {activeHospital?.name} ({staffList.length} كادر)
          </p>
        </div>
        <Can do={PERMISSIONS.STAFF_MANAGE}>
          <button
            className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            <i className="bi bi-person-plus-fill" />
            <span>إضافة كادر جديد</span>
          </button>
        </Can>
      </div>

      {/* Filter Bar */}
      <div className="nb-card p-3 mb-4 shadow-sm">
        <div className="row g-2 align-items-center">
          <div className="col-md-6">
            <div className="d-flex gap-2">
              <button
                className={`btn btn-sm ${filterRole === "all" ? "btn-primary" : "btn-outline-secondary"}`}
                onClick={() => setFilterRole("all")}
              >
                الكل ({staffList.length})
              </button>
              <button
                className={`btn btn-sm ${filterRole === ROLES.HOSPITAL_MANAGER ? "btn-primary" : "btn-outline-secondary"}`}
                onClick={() => setFilterRole(ROLES.HOSPITAL_MANAGER)}
              >
                مديرو الصرح ({staffList.filter((s) => s.role === ROLES.HOSPITAL_MANAGER || s.role === "HOSPITAL_ADMIN").length})
              </button>
              <button
                className={`btn btn-sm ${filterRole === ROLES.HOSPITAL_STAFF ? "btn-primary" : "btn-outline-secondary"}`}
                onClick={() => setFilterRole(ROLES.HOSPITAL_STAFF)}
              >
                طاقم الاستقبال والطوارئ ({staffList.filter((s) => s.role === ROLES.HOSPITAL_STAFF).length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Staff Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table">
            <thead>
              <tr>
                <th>الاسم والصفة</th>
                <th>البريد الإلكتروني</th>
                <th>الهاتف والوظيفة</th>
                <th>الدور والصلاحيات</th>
                <th>الحالة</th>
                <th>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-muted">
                    <i className="bi bi-people fs-2 text-muted d-block mb-2" />
                    لا يوجد كوادر مسجلين لهذا المستشفى
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staff) => (
                  <tr key={staff.id}>
                    <td>
                      <div className="fw-bold text-dark fs-6">{staff.ownerName || staff.name}</div>
                      <small className="text-muted">المعرف: {staff.id}</small>
                    </td>
                    <td>
                      <span className="font-monospace text-primary">{staff.email}</span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">{staff.department || "الرعاية الحرجة"}</div>
                      <small className="text-muted" dir="ltr">{staff.phone || "غير محدد"}</small>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          staff.role === ROLES.HOSPITAL_MANAGER || staff.role === "HOSPITAL_ADMIN"
                            ? "bg-primary text-white"
                            : "bg-info-subtle text-info-emphasis border"
                        }`}
                      >
                        {ROLE_LABELS[staff.role] || staff.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          staff.status === "active" ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"
                        }`}
                      >
                        {staff.status === "active" ? "نشط ومفعل" : "معلق / مجمد"}
                      </span>
                    </td>
                    <td>
                      <Can do={PERMISSIONS.STAFF_MANAGE}>
                        <button
                          className={`btn btn-sm ${
                            staff.status === "active" ? "btn-outline-danger" : "btn-outline-success"
                          }`}
                          onClick={() => handleToggleStatus(staff.id)}
                        >
                          {staff.status === "active" ? "تجميد الحساب" : "تفعيل الحساب"}
                        </button>
                      </Can>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={handleAddStaff}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">إضافة كادر طبي / استقبال جديد</h5>
                  <button type="button" className="btn-close" onClick={() => setShowAddModal(false)} />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">الاسم الكامل</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="مثال: د. أحمد رفعت"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">البريد الإلكتروني المهني</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="user@hospital.eg"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">رقم الهاتف</label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="01012345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">الدور والصلاحيات</label>
                    <select
                      className="form-select"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value={ROLES.HOSPITAL_STAFF}>طاقم استقبال وطوارئ (تحديث أسرّة، إدارة طلبات)</option>
                      <option value={ROLES.HOSPITAL_MANAGER}>مدير مستشفى (كامل صلاحيات الصرح وإدارة الكوادر)</option>
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">القسم التابع له</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="مثال: قسم الرعاية المركزة والطوارئ"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                    إلغاء
                  </button>
                  <button type="submit" className="btn btn-primary px-4">
                    حفظ الكادر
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
