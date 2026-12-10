// Nabda Hospital Portal - Bed Management
import React, { useState } from "react";
import { usePlatform } from "../../../context/PlatformContext";
import { BED_TYPES, BED_STATUS_LABEL, EQUIPMENT_OPTIONS } from "../../../utils/constants";
import { bedTypeLabel } from "../../../utils/helpers";
import { Can } from "../../../components/auth/Can";
import { PERMISSIONS } from "../../../services/permissions";

export function HospitalBeds() {
  const {
    activeHospital,
    activeHospitalId,
    activeHospitalBeds,
    addBedToHospital,
    updateBedStatus,
    updateBulkBedStatus,
  } = usePlatform();

  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBedIds, setSelectedBedIds] = useState([]);
  const [bulkSuccessMsg, setBulkSuccessMsg] = useState("");

  // New Bed Form State
  const [bedNumber, setBedNumber] = useState("");
  const [bedType, setBedType] = useState("icu");
  const [bedEquipment, setBedEquipment] = useState({
    oxygen: true,
    ventilator: false,
    monitor: true,
    infusionPump: false,
    suction: false,
    defibrillator: false,
    dialysis: false,
    phototherapy: false,
  });
  const [department, setDepartment] = useState("قسم الرعاية المركزة");
  const [roomNumber, setRoomNumber] = useState("غرفة 101");
  const [bedStatus, setBedStatus] = useState("available");

  const filteredBeds = activeHospitalBeds.filter((b) => {
    const matchType = typeFilter === "all" || b.type === typeFilter;
    const matchStatus = statusFilter === "all" || b.status === statusFilter;
    return matchType && matchStatus;
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedBedIds(filteredBeds.map((b) => b.id));
    } else {
      setSelectedBedIds([]);
    }
  };

  const handleToggleSelect = (bedId) => {
    setSelectedBedIds((prev) =>
      prev.includes(bedId) ? prev.filter((id) => id !== bedId) : [...prev, bedId]
    );
  };

  const handleBulkStatusChange = (newStatus) => {
    if (selectedBedIds.length === 0) return;
    updateBulkBedStatus(selectedBedIds, newStatus);
    setBulkSuccessMsg(`تم تحديث حالة ${selectedBedIds.length} سرير بنجاح إلى "${newStatus}".`);
    setSelectedBedIds([]);
    setTimeout(() => setBulkSuccessMsg(""), 4000);
  };

  const handleCreateBed = (e) => {
    e.preventDefault();
    if (!bedNumber.trim()) return;

    addBedToHospital(activeHospitalId, {
      number: bedNumber.trim(),
      type: bedType,
      ...bedEquipment,
      department: department.trim(),
      roomNumber: roomNumber.trim(),
      status: bedStatus,
    });

    setShowAddModal(false);
    setBedNumber("");
  };

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">إدارة مخزون الأسرّة</h2>
          <p className="text-muted small mb-0">
            تحديث ومتابعة أسرّة {activeHospital?.name} ({activeHospitalBeds.length} سرير مسجل)
          </p>
        </div>
        <Can do={PERMISSIONS.BEDS_CREATE}>
          <button
            className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            <i className="bi bi-plus-circle" />
            <span>إضافة سرير جديد</span>
          </button>
        </Can>
      </div>

      {bulkSuccessMsg && (
        <div className="alert alert-success alert-dismissible fade show mb-4" role="alert">
          <i className="bi bi-check-circle-fill me-2 ms-1" />
          {bulkSuccessMsg}
        </div>
      )}

      {/* Bulk Action Bar (Visible when beds are selected and user has bulk update permission) */}
      <Can do={PERMISSIONS.BEDS_BULK_UPDATE}>
        {selectedBedIds.length > 0 && (
          <div className="alert alert-primary d-flex flex-wrap align-items-center justify-content-between gap-3 shadow-sm mb-4">
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-primary fs-6 px-3 py-2 rounded-pill">
                تم تحديد {selectedBedIds.length} سرير
              </span>
              <span className="text-dark small fw-semibold">اختر الإجراء الجماعي لتطبيقه فوراً:</span>
            </div>
            <div className="d-flex gap-2 flex-wrap">
              <button
                className="btn btn-sm btn-success d-flex align-items-center gap-1"
                onClick={() => handleBulkStatusChange("available")}
              >
                <i className="bi bi-check-lg" />
                <span>تعيين كـ شاغر (متاح)</span>
              </button>
              <button
                className="btn btn-sm btn-danger d-flex align-items-center gap-1"
                onClick={() => handleBulkStatusChange("occupied")}
              >
                <i className="bi bi-person-fill" />
                <span>تعيين كـ مشغول</span>
              </button>
              <button
                className="btn btn-sm btn-warning text-dark d-flex align-items-center gap-1"
                onClick={() => handleBulkStatusChange("cleaning")}
              >
                <i className="bi bi-arrow-repeat" />
                <span>تعيين كـ قيد التطهير</span>
              </button>
              <button
                className="btn btn-sm btn-secondary d-flex align-items-center gap-1"
                onClick={() => handleBulkStatusChange("maintenance")}
              >
                <i className="bi bi-tools" />
                <span>تحت الصيانة</span>
              </button>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setSelectedBedIds([])}
              >
                إلغاء التحديد
              </button>
            </div>
          </div>
        )}
      </Can>

      {/* Filter Toolbar */}
      <div className="nb-card shadow-sm p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <select
              className="form-select"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">جميع أنواع الأسرّة الطبية</option>
              {BED_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">جميع حالات الأسرّة</option>
              <option value="available">متاح شاغر</option>
              <option value="occupied">مشغول بمرضى</option>
              <option value="cleaning">قيد التطهير</option>
              <option value="reserved">محجوز مؤقتاً</option>
              <option value="maintenance">تحت الصيانة</option>
            </select>
          </div>

          <div className="col-12 col-md-4 text-md-end">
            <span className="text-muted small fw-bold">
              المعروض: {filteredBeds.length} من {activeHospitalBeds.length} سرير
            </span>
          </div>
        </div>
      </div>

      {/* Beds Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table">
            <thead>
              <tr>
                <th style={{ width: "40px" }}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={filteredBeds.length > 0 && selectedBedIds.length === filteredBeds.length}
                    onChange={handleSelectAll}
                    title="تحديد الكل"
                  />
                </th>
                <th>كود السرير</th>
                <th>نوع السرير الطبي</th>
                <th>القسم والغرفة</th>
                <th>التجهيزات الطبية</th>
                <th>الحالة الحالية</th>
                <th>تغيير الحالة الفوري</th>
              </tr>
            </thead>
            <tbody>
              {filteredBeds.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <i className="bi bi-heart-pulse fs-2 text-muted d-block mb-2" />
                    لا توجد أسرّة مطابقة للفلاتر المحددة
                  </td>
                </tr>
              ) : (
                filteredBeds.map((bed) => (
                  <tr key={bed.id} className={selectedBedIds.includes(bed.id) ? "table-active" : ""}>
                    <td>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedBedIds.includes(bed.id)}
                        onChange={() => handleToggleSelect(bed.id)}
                      />
                    </td>
                    <td>
                      <div className="fw-bold text-dark fs-6">{bed.number}</div>
                      <small className="text-muted">المعرف: {bed.id}</small>
                    </td>
                    <td>
                      <span className="badge bg-mint text-primary-dark fs-xs">
                        {bedTypeLabel(bed.type)}
                      </span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">{bed.department || "الرعاية الحرجة"}</div>
                      <small className="text-muted">{bed.roomNumber || "غرفة عامة"}</small>
                    </td>
                    <td>
                      <div className="d-flex gap-1 flex-wrap">
                        {EQUIPMENT_OPTIONS.filter((eq) => bed[eq.key]).map((eq) => (
                          <span
                            key={eq.key}
                            className="badge bg-info-subtle text-info border border-info-subtle"
                          >
                            <i className={`bi ${eq.icon} me-1`} /> {eq.label}
                          </span>
                        ))}
                        {EQUIPMENT_OPTIONS.every((eq) => !bed[eq.key]) && (
                          <span className="text-muted fs-xs">تجهيز قياسي</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {bed.status === "available" ? (
                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                          متاح شاغر
                        </span>
                      ) : bed.status === "occupied" ? (
                        <span className="badge bg-danger-subtle text-danger border border-danger-subtle">
                          مشغول
                        </span>
                      ) : bed.status === "cleaning" ? (
                        <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
                          قيد التطهير
                        </span>
                      ) : bed.status === "maintenance" ? (
                        <span className="badge bg-secondary-subtle text-secondary border border-secondary-subtle">
                          تحت الصيانة
                        </span>
                      ) : (
                        <span className="badge bg-info-subtle text-info border border-info-subtle">
                          محجوز
                        </span>
                      )}
                    </td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ minWidth: "140px" }}
                        value={bed.status}
                        onChange={(e) => updateBedStatus(bed.id, e.target.value)}
                      >
                        <option value="available">متاح شاغر</option>
                        <option value="occupied">مشغول بمريض</option>
                        <option value="cleaning">قيد التطهير</option>
                        <option value="reserved">محجوز</option>
                        <option value="maintenance">تحت الصيانة</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Bed Modal */}
      {showAddModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header border-bottom">
                <h5 className="modal-title fw-bold">إضافة سرير طبي جديد بالمستشفى</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddModal(false)}
                />
              </div>
              <form onSubmit={handleCreateBed}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-bold">رقم / كود السرير</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="مثال: ICU-09 أو W-14"
                      value={bedNumber}
                      onChange={(e) => setBedNumber(e.target.value)}
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold">نوع السرير</label>
                    <select
                      className="form-select"
                      value={bedType}
                      onChange={(e) => setBedType(e.target.value)}
                    >
                      {BED_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-bold">القسم الطبي</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="العناية المركزة"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-bold">رقم الغرفة</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="غرفة 204"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-bold d-block mb-2">التجهيزات الحيوية للسرير</label>
                    <div className="row g-2">
                      {EQUIPMENT_OPTIONS.map((eq) => (
                        <div className="col-6" key={eq.key}>
                          <div className="form-check">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`newBed-${eq.key}`}
                              checked={Boolean(bedEquipment[eq.key])}
                              onChange={(e) =>
                                setBedEquipment((prev) => ({ ...prev, [eq.key]: e.target.checked }))
                              }
                            />
                            <label className="form-check-label fw-semibold small" htmlFor={`newBed-${eq.key}`}>
                              {eq.fullLabel || eq.label}
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-bold">الحالة الأولية للسرير</label>
                    <select
                      className="form-select"
                      value={bedStatus}
                      onChange={(e) => setBedStatus(e.target.value)}
                    >
                      <option value="available">متاح شاغر</option>
                      <option value="occupied">مشغول</option>
                      <option value="cleaning">قيد التطهير</option>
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
                    إضافة السرير لمخزون المستشفى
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
