// Nabda Super Admin - Hospital Details & Edit Page
import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { AREAS } from "../../../utils/constants";

export function AdminHospitalDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    hospitals,
    updateHospital,
    toggleHospitalStatus,
    beds,
    accounts,
    setActiveHospitalId,
  } = usePlatform();

  const hospital = hospitals.find((h) => h.id === id);

  // Editable Form State
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(hospital?.name || "");
  const [nameEn, setNameEn] = useState(hospital?.nameEn || "");
  const [type, setType] = useState(hospital?.type || "حكومي");
  const [area, setArea] = useState(hospital?.area || AREAS[0]);
  const [phone, setPhone] = useState(hospital?.phone || "");
  const [email, setEmail] = useState(hospital?.email || "");
  const [address, setAddress] = useState(hospital?.address || "");
  const [description, setDescription] = useState(hospital?.description || "");
  const [visitingHours, setVisitingHours] = useState(hospital?.visitingHours || "");
  const [emergencyCapacity, setEmergencyCapacity] = useState(hospital?.emergencyCapacity || "");
  const [saveToast, setSaveToast] = useState(false);

  if (!hospital) {
    return (
      <div className="container py-5 text-center">
        <div className="nb-card p-5 max-w-md mx-auto">
          <i className="bi bi-hospital fs-1 text-muted d-block mb-3" />
          <h4 className="fw-bold">المستشفى غير موجود</h4>
          <p className="text-muted">لم يتم العثور على سجل مستشفى بهذا المعرف.</p>
          <Link to="/admin/hospitals" className="btn btn-primary mt-2">
            العودة للمستشفيات
          </Link>
        </div>
      </div>
    );
  }

  // Hospital Stats
  const hospitalBeds = beds.filter((b) => b.hospitalId === hospital.id);
  const availBeds = hospitalBeds.filter((b) => b.status === "available").length;
  const occupiedBeds = hospitalBeds.filter((b) => b.status === "occupied" || b.status === "reserved").length;
  const cleaningBeds = hospitalBeds.filter((b) => b.status === "cleaning").length;

  // Hospital Accounts
  const linkedAccounts = accounts.filter((a) => a.hospitalId === hospital.id);

  const handleSave = (e) => {
    e.preventDefault();
    updateHospital(hospital.id, {
      name,
      nameEn,
      type,
      area,
      phone,
      email,
      address,
      description,
      visitingHours,
      emergencyCapacity,
    });
    setIsEditing(false);
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const handleSwitchToHospitalPortal = () => {
    setActiveHospitalId(hospital.id);
    navigate("/hospital/dashboard");
  };

  return (
    <div className="container-fluid p-0">
      {saveToast && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-3">
          <i className="bi bi-check-circle-fill" />
          <span>تم حفظ وتحديث بيانات المستشفى بنجاح!</span>
        </div>
      )}

      {/* Top Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div className="d-flex align-items-center gap-3">
          <Link to="/admin/hospitals" className="btn btn-sm btn-outline-secondary">
            <i className="bi bi-arrow-right" />
          </Link>
          <div>
            <h2 className="fw-bold mb-1 d-flex align-items-center gap-2">
              <span>{hospital.name}</span>
              <span
                className={`badge fs-xs ${
                  hospital.status === "active" ? "bg-success" : "bg-danger"
                }`}
              >
                {hospital.status === "active" ? "نشط" : "معطل"}
              </span>
            </h2>
            <p className="text-muted small mb-0">{hospital.nameEn} — كود المعرف: {hospital.id}</p>
          </div>
        </div>

        <div className="d-flex gap-2">
          <button
            className={`btn btn-sm ${
              hospital.status === "active" ? "btn-outline-danger" : "btn-outline-success"
            }`}
            onClick={() => toggleHospitalStatus(hospital.id)}
          >
            <i className="bi bi-power me-1" />
            {hospital.status === "active" ? "تعطيل الصرح" : "تفعيل الصرح"}
          </button>

          <button
            className="btn btn-sm btn-primary d-flex align-items-center gap-1 shadow-sm"
            onClick={handleSwitchToHospitalPortal}
            title="الانتقال إلى لوحة تحكم هذا المستشفى ككادر طبي"
          >
            <i className="bi bi-box-arrow-in-left" />
            <span>دخول لوحة المستشفى</span>
          </button>
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="nb-card p-3 shadow-sm text-center">
            <div className="fs-3 fw-bold text-dark">{hospitalBeds.length}</div>
            <small className="text-muted fw-bold">إجمالي الأسرّة المسجلة</small>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="nb-card p-3 shadow-sm text-center">
            <div className="fs-3 fw-bold text-success">{availBeds}</div>
            <small className="text-muted fw-bold">أسرّة شاغرة متاحة</small>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="nb-card p-3 shadow-sm text-center">
            <div className="fs-3 fw-bold text-danger">{occupiedBeds}</div>
            <small className="text-muted fw-bold">أسرّة مشغولة ومحجوزة</small>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="nb-card p-3 shadow-sm text-center">
            <div className="fs-3 fw-bold text-warning">{cleaningBeds}</div>
            <small className="text-muted fw-bold">أسرّة قيد التطهير</small>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Left Column: Hospital Info Form (View/Edit) */}
        <div className="col-12 col-lg-8">
          <div className="nb-card shadow-sm p-4">
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h5 className="fw-bold mb-0">بيانات الصرح الطبي</h5>
              <button
                className="btn btn-sm btn-outline-primary"
                onClick={() => setIsEditing(!isEditing)}
              >
                <i className={`bi ${isEditing ? "bi-x-lg" : "bi-pencil"} me-1`} />
                {isEditing ? "إلغاء التعديل" : "تعديل البيانات"}
              </button>
            </div>

            {isEditing ? (
              <form onSubmit={handleSave}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">الاسم بالعربية</label>
                    <input
                      type="text"
                      className="form-control"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">الاسم بالإنجليزية</label>
                    <input
                      type="text"
                      className="form-control"
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">النوع والملكية</label>
                    <select
                      className="form-select"
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                    >
                      <option value="حكومي">حكومي</option>
                      <option value="جامعي / تخصصي">جامعي / تخصصي</option>
                      <option value="خاص">خاص</option>
                      <option value="تأمين صحي">تأمين صحي</option>
                      <option value="خيري">خيري</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">المركز / النطاق</label>
                    <select
                      className="form-select"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                    >
                      {AREAS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">الهاتف</label>
                    <input
                      type="text"
                      className="form-control"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">البريد الإلكتروني</label>
                    <input
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-bold">مواعيد الزيارة</label>
                    <input
                      type="text"
                      className="form-control"
                      value={visitingHours}
                      onChange={(e) => setVisitingHours(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-bold">العنوان التفصيلي</label>
                    <input
                      type="text"
                      className="form-control"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-bold">الوصف التعريفي</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    إلغاء
                  </button>
                  <button type="submit" className="btn btn-primary px-4 fw-bold shadow-sm">
                    حفظ التغييرات
                  </button>
                </div>
              </form>
            ) : (
              <div className="row g-3">
                <div className="col-sm-6">
                  <small className="text-muted d-block">الاسم بالعربية</small>
                  <div className="fw-bold">{hospital.name}</div>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">الاسم بالإنجليزية</small>
                  <div className="fw-bold">{hospital.nameEn || "—"}</div>
                </div>
                <div className="col-sm-4">
                  <small className="text-muted d-block">النوع والتبعية</small>
                  <span className="badge bg-mint text-primary-dark">{hospital.type}</span>
                </div>
                <div className="col-sm-4">
                  <small className="text-muted d-block">المركز</small>
                  <div className="fw-semibold">{hospital.area}</div>
                </div>
                <div className="col-sm-4">
                  <small className="text-muted d-block">الهاتف الرسمي</small>
                  <div className="fw-semibold" dir="ltr">
                    {hospital.phone}
                  </div>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">البريد الإلكتروني</small>
                  <div className="fw-semibold">{hospital.email || "—"}</div>
                </div>
                <div className="col-sm-6">
                  <small className="text-muted d-block">مواعيد الزيارة</small>
                  <div className="fw-semibold">{hospital.visitingHours || "غير محدد"}</div>
                </div>
                <div className="col-12">
                  <small className="text-muted d-block">العنوان الكامل</small>
                  <div className="fw-semibold">{hospital.address}</div>
                </div>
                <div className="col-12">
                  <small className="text-muted d-block">نبذة تعريفية</small>
                  <p className="text-muted mb-0">{hospital.description}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Linked Staff Accounts & Quick Links */}
        <div className="col-12 col-lg-4">
          <div className="nb-card shadow-sm mb-4">
            <div className="nb-card-header d-flex justify-content-between align-items-center">
              <h6 className="fw-bold mb-0">حسابات الكوادر الطبية</h6>
              <Link to="/admin/accounts" className="btn btn-sm btn-link text-decoration-none">
                إدارة
              </Link>
            </div>
            <div className="nb-card-body p-0">
              {linkedAccounts.length === 0 ? (
                <div className="p-3 text-center text-muted small">
                  لا توجد حسابات كوادر مرتبطة بهذا المستشفى حتى الآن.
                  <div className="mt-2">
                    <Link to="/admin/accounts" className="btn btn-sm btn-outline-primary">
                      إنشاء حساب كادر
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="list-group list-group-flush small">
                  {linkedAccounts.map((acc) => (
                    <li key={acc.id} className="list-group-item px-3 py-2 border-bottom">
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="fw-bold text-dark">{acc.ownerName}</div>
                        <span className="badge bg-light text-primary border">{acc.role}</span>
                      </div>
                      <small className="text-muted d-block">{acc.email}</small>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="nb-card shadow-sm p-3">
            <h6 className="fw-bold mb-2">معاينة صفحات الجمهور</h6>
            <p className="text-muted small mb-3">
              استعرض كيف يرى المرضى وعائلاتهم صفحة المستشفى واستمارة الحجز.
            </p>
            <div className="d-grid gap-2">
              <Link to={`/hospital/${hospital.id}`} className="btn btn-sm btn-outline-primary" target="_blank">
                <i className="bi bi-box-arrow-up-left me-1" />
                صفحة المستشفى للجمهور
              </Link>
              <Link to={`/book/${hospital.id}`} className="btn btn-sm btn-outline-success" target="_blank">
                <i className="bi bi-calendar2-plus me-1" />
                استمارة حجز سرير
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
