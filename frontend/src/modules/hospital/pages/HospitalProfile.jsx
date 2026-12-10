// Nabda Hospital Portal - Hospital Profile Management
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../../context/PlatformContext";

export function HospitalProfile() {
  const { activeHospital, updateHospital } = usePlatform();

  const [name, setName] = useState(activeHospital?.name || "");
  const [nameEn, setNameEn] = useState(activeHospital?.nameEn || "");
  const [phone, setPhone] = useState(activeHospital?.phone || "");
  const [email, setEmail] = useState(activeHospital?.email || "");
  const [address, setAddress] = useState(activeHospital?.address || "");
  const [description, setDescription] = useState(activeHospital?.description || "");
  const [visitingHours, setVisitingHours] = useState(activeHospital?.visitingHours || "");
  const [emergencyCapacity, setEmergencyCapacity] = useState(activeHospital?.emergencyCapacity || "");
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    updateHospital(activeHospital.id, {
      name,
      nameEn,
      phone,
      email,
      address,
      description,
      visitingHours,
      emergencyCapacity,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">الملف التعريفي للمستشفى</h2>
          <p className="text-muted small mb-0">
            تحديث البيانات العامة وساعات الزيارة وطاقة الطوارئ المعروضة للجمهور
          </p>
        </div>

        <Link
          to={`/hospital/${activeHospital?.id}`}
          className="btn btn-outline-primary d-flex align-items-center gap-1 shadow-sm"
          target="_blank"
        >
          <i className="bi bi-box-arrow-up-left" />
          <span>معاينة صفحة الجمهور</span>
        </Link>
      </div>

      {saved && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4 shadow-sm">
          <i className="bi bi-check-circle-fill" />
          <span>تم حفظ وتحديث الملف التعريفي بنجاح!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="nb-card shadow-sm p-4 p-md-5">
        <h5 className="fw-bold mb-3 pb-2 border-bottom">البيانات الأساسية للصرح</h5>

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label small fw-bold">اسم المستشفى بالعربية</label>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-bold">اسم المستشفى بالإنجليزية</label>
            <input
              type="text"
              className="form-control"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-bold">هاتف الاستقبال والطوارئ</label>
            <input
              type="text"
              className="form-control"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-bold">البريد الإلكتروني للرد على الاستفسارات</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-bold">العنوان التفصيلي</label>
            <input
              type="text"
              className="form-control"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-bold">نبذة تعريفية بالخدمات الطبية</label>
            <textarea
              className="form-control"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <h5 className="fw-bold mb-3 pb-2 border-bottom">أوقات العمل والطوارئ</h5>

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label small fw-bold">مواعيد زيارة المرضى</label>
            <input
              type="text"
              className="form-control"
              placeholder="مثال: يومياً من 3:00 مساءً حتى 7:00 مساءً"
              value={visitingHours}
              onChange={(e) => setVisitingHours(e.target.value)}
            />
          </div>

          <div className="col-md-6">
            <label className="form-label small fw-bold">طاقة استيعاب الطوارئ والاستقبال</label>
            <input
              type="text"
              className="form-control"
              placeholder="مثال: استقبال طوارئ مجهز 24 ساعة لجميع الحالات الحرجة"
              value={emergencyCapacity}
              onChange={(e) => setEmergencyCapacity(e.target.value)}
            />
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 pt-3 border-top">
          <button type="submit" className="btn btn-primary px-5 fw-bold shadow-sm">
            حفظ التغييرات
          </button>
        </div>
      </form>
    </div>
  );
}
