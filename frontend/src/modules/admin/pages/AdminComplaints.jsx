// Nabda Super Admin - Citizen Complaints & Feedback Management
import React, { useState, useEffect } from "react";
import { apiService } from "../../../services/api";

export function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [newStatus, setNewStatus] = useState("resolved");

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await apiService.getComplaints();
      setComplaints(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetails = (cmp) => {
    setActiveComplaint(cmp);
    setResolutionNotes(cmp.resolutionNotes || "");
    setNewStatus(cmp.status === "pending" ? "in_review" : cmp.status);
  };

  const handleSaveResolution = async (e) => {
    e.preventDefault();
    if (!activeComplaint) return;
    await apiService.updateComplaintStatus(activeComplaint.id, newStatus, resolutionNotes);
    setActiveComplaint(null);
    loadComplaints();
  };

  const filtered = complaints.filter((c) => {
    if (filterStatus === "all") return true;
    return c.status === filterStatus;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "pending":
        return <span className="badge bg-danger-subtle text-danger border border-danger-subtle">قيد الانتظار</span>;
      case "in_review":
        return <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">قيد التحقيق</span>;
      case "resolved":
        return <span className="badge bg-success-subtle text-success border border-success-subtle">تم الحل والإفادة</span>;
      default:
        return <span className="badge bg-secondary">{status}</span>;
    }
  };

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">شكاوى واستفسارات المواطنين</h2>
          <p className="text-muted small mb-0">
            متابعة البلاغات الواردة من المرضى وذويهم حول جودة الخدمة وتحديث الأسرّة ({complaints.length} شكوى)
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="nb-card p-3 mb-4 shadow-sm">
        <div className="d-flex gap-2 flex-wrap">
          <button
            className={`btn btn-sm ${filterStatus === "all" ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setFilterStatus("all")}
          >
            جميع الشكاوى ({complaints.length})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === "pending" ? "btn-danger" : "btn-outline-danger"}`}
            onClick={() => setFilterStatus("pending")}
          >
            جديدة معلقة ({complaints.filter((c) => c.status === "pending").length})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === "in_review" ? "btn-warning text-dark" : "btn-outline-warning text-dark"}`}
            onClick={() => setFilterStatus("in_review")}
          >
            قيد التحقيق ({complaints.filter((c) => c.status === "in_review").length})
          </button>
          <button
            className={`btn btn-sm ${filterStatus === "resolved" ? "btn-success" : "btn-outline-success"}`}
            onClick={() => setFilterStatus("resolved")}
          >
            تمت المعالجة ({complaints.filter((c) => c.status === "resolved").length})
          </button>
        </div>
      </div>

      {/* Complaints Table */}
      <div className="nb-card shadow-sm">
        <div className="table-responsive">
          <table className="nb-table align-middle">
            <thead>
              <tr>
                <th>رقم البلاغ</th>
                <th>اسم المواطن والهاتف</th>
                <th>المستشفى المعني</th>
                <th>موضوع الشكوى</th>
                <th>الحالة</th>
                <th>تاريخ التقديم</th>
                <th>الإجراء</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-muted">
                    <i className="bi bi-chat-square-text fs-2 d-block mb-2 text-muted" />
                    لا توجد شكاوى مطابقة لمعايير البحث
                  </td>
                </tr>
              ) : (
                filtered.map((cmp) => (
                  <tr key={cmp.id}>
                    <td>
                      <span className="font-monospace fw-bold text-dark">#{cmp.id}</span>
                    </td>
                    <td>
                      <div className="fw-semibold text-dark">{cmp.patientName}</div>
                      <small className="text-muted" dir="ltr">{cmp.phone}</small>
                    </td>
                    <td>
                      <span className="fw-semibold text-primary">{cmp.hospitalName}</span>
                    </td>
                    <td>
                      <div className="text-dark text-truncate" style={{ maxWidth: "240px" }}>
                        {cmp.subject}
                      </div>
                    </td>
                    <td>{getStatusBadge(cmp.status)}</td>
                    <td>
                      <span className="text-muted fs-xs">{cmp.submittedAt}</span>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleOpenDetails(cmp)}
                      >
                        معاينة واتخاذ إجراء
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Resolution Details Modal */}
      {activeComplaint && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <form onSubmit={handleSaveResolution}>
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">تفاصيل الشكوى #{activeComplaint.id}</h5>
                  <button type="button" className="btn-close" onClick={() => setActiveComplaint(null)} />
                </div>
                <div className="modal-body">
                  <div className="row g-3 mb-3 bg-light p-3 rounded-3">
                    <div className="col-md-6">
                      <span className="text-muted small">مقدم البلاغ: </span>
                      <strong>{activeComplaint.patientName}</strong> ({activeComplaint.phone})
                    </div>
                    <div className="col-md-6">
                      <span className="text-muted small">الصرح الطبي المعني: </span>
                      <strong>{activeComplaint.hospitalName}</strong>
                    </div>
                    <div className="col-12">
                      <span className="text-muted small">الموضوع: </span>
                      <strong>{activeComplaint.subject}</strong>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-bold">نص الشكوى المقدمة:</label>
                    <div className="p-3 bg-white border rounded-3 leading-relaxed">
                      {activeComplaint.message}
                    </div>
                  </div>

                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label fw-bold">تحديث الحالة:</label>
                      <select
                        className="form-select"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                      >
                        <option value="pending">قيد الانتظار</option>
                        <option value="in_review">قيد التحقيق</option>
                        <option value="resolved">تم الحل والإفادة</option>
                      </select>
                    </div>
                    <div className="col-md-8">
                      <label className="form-label fw-bold">ملاحظات التحقيق والحل:</label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="وثّق الإجراء المتخذ مع المستشفى أو المواطن..."
                        value={resolutionNotes}
                        onChange={(e) => setResolutionNotes(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveComplaint(null)}>
                    إغلاق
                  </button>
                  <button type="submit" className="btn btn-primary px-4">
                    حفظ القرار والتحديث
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
