// Nabda Hospital Portal - Department & Staff Settings
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";

export function HospitalSettings() {
  const { activeHospital, activeHospitalId, accounts, updateHospital } = usePlatform();

  const hospitalStaff = accounts.filter((a) => a.hospitalId === activeHospitalId);
  const [departments, setDepartments] = useState(
    activeHospital?.departments || ["العناية المركزة", "الطوارئ", "الحضانات", "قسم العزل"]
  );
  const [newDept, setNewDept] = useState("");
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [toast, setToast] = useState(false);

  const handleAddDept = (e) => {
    e.preventDefault();
    if (!newDept.trim() || departments.includes(newDept.trim())) return;
    const updated = [...departments, newDept.trim()];
    setDepartments(updated);
    updateHospital(activeHospitalId, { departments: updated });
    setNewDept("");
  };

  const handleRemoveDept = (deptToRemove) => {
    const updated = departments.filter((d) => d !== deptToRemove);
    setDepartments(updated);
    updateHospital(activeHospitalId, { departments: updated });
  };

  const handleSaveSettings = () => {
    setToast(true);
    setTimeout(() => setToast(false), 3000);
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">إعدادات القسم والكوادر</h2>
          <p className="text-muted small mb-0">
            تخصيص الأقسام الطبية، حسابات الطاقم، وتنبيهات الأسرّة في {activeHospital?.name}
          </p>
        </div>
      </div>

      {toast && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-check-circle-fill" />
          <span>تم حفظ تفضيلات القسم بنجاح!</span>
        </div>
      )}

      <div className="row g-4">
        {/* Left Column: Departments Config */}
        <div className="col-12 col-lg-7">
          <div className="nb-card shadow-sm p-4 mb-4">
            <h5 className="fw-bold mb-3 pb-2 border-bottom">الأقسام الطبية المعتمدة بالمستشفى</h5>
            <p className="text-muted small mb-3">
              الأقسام التي يمكن لطاقم التمريض والاستقبال إسناد وتوزيع الأسرّة إليها:
            </p>

            <div className="d-flex flex-wrap gap-2 mb-4">
              {departments.map((dept) => (
                <span
                  key={dept}
                  className="badge bg-mint text-primary-dark p-2 px-3 rounded-pill fs-sm d-inline-flex align-items-center gap-2 border"
                >
                  <i className="bi bi-check2-circle text-primary" />
                  <span>{dept}</span>
                  <button
                    type="button"
                    className="btn-close btn-close-sm"
                    style={{ fontSize: "0.6rem" }}
                    onClick={() => handleRemoveDept(dept)}
                    title="حذف القسم"
                  />
                </span>
              ))}
            </div>

            <form onSubmit={handleAddDept} className="d-flex gap-2">
              <input
                type="text"
                className="form-control"
                placeholder="أضف قسماً طبياً جديداً (مثال: جراحة المخ والأعصاب)..."
                value={newDept}
                onChange={(e) => setNewDept(e.target.value)}
              />
              <button type="submit" className="btn btn-primary text-nowrap px-4 fw-bold">
                <i className="bi bi-plus-lg me-1" /> إضافة
              </button>
            </form>
          </div>

          <div className="nb-card shadow-sm p-4">
            <h5 className="fw-bold mb-3 pb-2 border-bottom">تفضيلات شاشة المراقبة اللحظية</h5>

            <div className="mb-3 form-check form-switch p-0 d-flex justify-content-between align-items-center">
              <div>
                <label className="form-check-label fw-bold d-block">
                  التنبيه الصوتي عند وصول طلب مريض جديد
                </label>
                <small className="text-muted">
                  تشغيل نغمة تنبيه صوتية لتنبيه طاقم الاستقبال فور إرسال الطلب.
                </small>
              </div>
              <input
                className="form-check-input ms-0"
                type="checkbox"
                style={{ width: "2.5em", height: "1.25em" }}
                checked={soundAlerts}
                onChange={(e) => setSoundAlerts(e.target.checked)}
              />
            </div>

            <div className="mb-3 form-check form-switch p-0 d-flex justify-content-between align-items-center">
              <div>
                <label className="form-check-label fw-bold d-block">
                  التحديث التلقائي الدوري لحالة الأسرّة
                </label>
                <small className="text-muted">
                  مزامنة رصيد الأسرّة الشاغرة كل 30 ثانية دون الحاجة لإعادة تحميل الصفحة.
                </small>
              </div>
              <input
                className="form-check-input ms-0"
                type="checkbox"
                style={{ width: "2.5em", height: "1.25em" }}
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
            </div>

            <div className="text-end pt-3 border-top">
              <button
                type="button"
                className="btn btn-outline-primary px-4 fw-bold"
                onClick={handleSaveSettings}
              >
                حفظ التفضيلات
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Staff Accounts List for this Hospital */}
        <div className="col-12 col-lg-5">
          <div className="nb-card shadow-sm p-4">
            <h5 className="fw-bold mb-3 pb-2 border-bottom">طاقم العمل المسجل لهذا المستشفى</h5>
            <p className="text-muted small mb-3">
              قائمة الكوادر المصرح لهم بتحديث الأسرّة وقبول الطلبات في {activeHospital?.name}:
            </p>

            {hospitalStaff.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                لا توجد حسابات كوادر مسجلة مباشرة لهذا المستشفى حتى الآن.
              </div>
            ) : (
              <ul className="list-group list-group-flush small">
                {hospitalStaff.map((staff) => (
                  <li key={staff.id} className="list-group-item px-0 py-2 border-bottom">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-bold text-dark">{staff.ownerName}</div>
                        <small className="text-muted">{staff.email}</small>
                      </div>
                      <span className="badge bg-mint text-primary-dark">
                        {staff.role === "HOSPITAL_ADMIN" ? "مدير المستشفى" : "طاقم استقبال"}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
