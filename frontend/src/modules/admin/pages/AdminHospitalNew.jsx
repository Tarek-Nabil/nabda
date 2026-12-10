// Nabda Super Admin - Add New Hospital Form
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";
import { AREAS, IMAGES } from "../../../utils/constants";

export function AdminHospitalNew() {
  const navigate = useNavigate();
  const { addHospital, settings } = usePlatform();

  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [type, setType] = useState("حكومي");
  const [governorate, setGovernorate] = useState(settings.governorateName || "المنيا");
  const [area, setArea] = useState(AREAS[0]);
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("active");
  const [selectedDepartments, setSelectedDepartments] = useState([
    "العناية المركزة",
    "قسم الطوارئ",
    "الحضانات",
  ]);

  const allDepts = [
    "العناية المركزة",
    "قسم الطوارئ",
    "الحضانات والولادة",
    "قسم العزل",
    "الجراحة العامة",
    "الباطنة والقلب",
    "غسيل الكلى",
    "الأطفال",
  ];

  const handleDeptToggle = (dept) => {
    setSelectedDepartments((prev) =>
      prev.includes(dept) ? prev.filter((d) => d !== dept) : [...prev, dept]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    addHospital({
      name: name.trim(),
      nameEn: nameEn.trim(),
      type,
      governorate,
      area,
      address: address.trim() || `مركز ${area}، محافظة ${governorate}`,
      phone: phone.trim() || "086-0000000",
      email: email.trim(),
      description: description.trim() || "صرح طبي معتمد يقدم خدمات الرعاية الصحية للمواطنين.",
      image: IMAGES.h1,
      status,
      departments: selectedDepartments,
    });

    navigate("/admin/hospitals");
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex align-items-center gap-2 mb-3">
        <Link to="/admin/hospitals" className="btn btn-sm btn-outline-secondary">
          <i className="bi bi-arrow-right" /> العودة لقائمة المستشفيات
        </Link>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">تسجيل وإضافة مستشفى جديد</h2>
          <p className="text-muted small mb-0">
            إدخال وتدقيق بيانات الصرح الطبي وربطه بمنظومة نبضة الموحدة
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="nb-card shadow-sm p-4 p-md-5">
        <div className="row g-4">
          {/* Hospital Names */}
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold">
              اسم المستشفى باللغة العربية <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="مثال: مستشفى سمالوط التخصصي"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-bold">اسم المستشفى بالإنجليزية</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Samalout Specialized Hospital"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
          </div>

          {/* Type & Status */}
          <div className="col-12 col-md-4">
            <label className="form-label fw-bold">نوع وملكية المستشفى</label>
            <select className="form-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="حكومي">حكومي (وزارة الصحة)</option>
              <option value="جامعي / تخصصي">جامعي / تخصصي</option>
              <option value="تأمين صحي">تأمين صحي شامل</option>
              <option value="خاص">قطاع خاص</option>
              <option value="خيري">خيري / جمعية أهلية</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-bold">المحافظة</label>
            <input
              type="text"
              className="form-control bg-light"
              value={governorate}
              onChange={(e) => setGovernorate(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label fw-bold">المركز / المدينة</label>
            <select className="form-select" value={area} onChange={(e) => setArea(e.target.value)}>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          {/* Contacts */}
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold">رقم الهاتف الرسمي</label>
            <input
              type="text"
              className="form-control"
              placeholder="مثال: 0862345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-bold">البريد الإلكتروني الرسمي</label>
            <input
              type="email"
              className="form-control"
              placeholder="e.g. contact@hospital.eg"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Address */}
          <div className="col-12">
            <label className="form-label fw-bold">العنوان التفصيلي</label>
            <input
              type="text"
              className="form-control"
              placeholder="اسم الشارع، علامة مميزة، الحي أو المركز"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="col-12">
            <label className="form-label fw-bold">نبذة تعريفية عن المستشفى</label>
            <textarea
              className="form-control"
              rows={3}
              placeholder="اكتب وصفاً مختصراً عن الخدمات والإمكانات الطبية للمستشفى..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Departments Checkboxes */}
          <div className="col-12">
            <label className="form-label fw-bold d-block mb-2">الأقسام الطبية المتاحة</label>
            <div className="row g-2">
              {allDepts.map((d) => (
                <div key={d} className="col-6 col-md-3">
                  <div className="form-check p-2 border rounded-3 bg-light">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`dept-${d}`}
                      checked={selectedDepartments.includes(d)}
                      onChange={() => handleDeptToggle(d)}
                    />
                    <label className="form-check-label fw-semibold fs-sm me-2" htmlFor={`dept-${d}`}>
                      {d}
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Status Selection */}
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold">حالة تفعيل المستشفى على المنصة</label>
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="active">نشط ومتاح للجمهور ولطلبات الحجز</option>
              <option value="inactive">معطل مؤقتاً (تحت التجهيز / صيانة)</option>
            </select>
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mt-4 pt-4 border-top">
          <Link to="/admin/hospitals" className="btn btn-outline-secondary px-4">
            إلغاء
          </Link>
          <button type="submit" className="btn btn-primary px-5 fw-bold shadow-sm">
            حفظ وإضافة المستشفى
          </button>
        </div>
      </form>
    </div>
  );
}
