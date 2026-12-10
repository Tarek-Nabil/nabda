// Nabda Hospital Portal - Notifications Center (Hospital Isolated)
import React, { useState, useEffect } from "react";
import { usePlatform } from "../../../context/PlatformContext";
import { apiService } from "../../../services/api";

export function HospitalNotifications() {
  const { activeHospital, activeHospitalId } = usePlatform();
  const [notifications, setNotifications] = useState([]);
  const [filterRead, setFilterRead] = useState("all");

  useEffect(() => {
    loadNotifications();
  }, [activeHospitalId]);

  const loadNotifications = async () => {
    const list = await apiService.getNotifications(activeHospitalId);
    setNotifications(list);
  };

  const handleMarkAsRead = async (id) => {
    await apiService.markNotificationAsRead(id);
    loadNotifications();
  };

  const handleMarkAllRead = async () => {
    await apiService.markAllNotificationsAsRead(activeHospitalId);
    loadNotifications();
  };

  const filtered = notifications.filter((n) => {
    if (filterRead === "unread") return !n.read;
    if (filterRead === "read") return n.read;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="container-fluid p-0" dir="rtl">
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <div>
          <h2 className="fw-bold mb-1">مركز الإشعارات والتنبيهات</h2>
          <p className="text-muted small mb-0">
            التنبيهات الفورية الواردة لمستشفى {activeHospital?.name} ({unreadCount} إشعار غير مقروء)
          </p>
        </div>
        {unreadCount > 0 && (
          <button className="btn btn-outline-primary btn-sm" onClick={handleMarkAllRead}>
            <i className="bi bi-check2-all me-1 ms-1" />
            تحديد الكل كمقروء
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="nb-card p-3 mb-4 shadow-sm">
        <div className="d-flex gap-2">
          <button
            className={`btn btn-sm ${filterRead === "all" ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => setFilterRead("all")}
          >
            جميع الإشعارات ({notifications.length})
          </button>
          <button
            className={`btn btn-sm ${filterRead === "unread" ? "btn-warning text-dark" : "btn-outline-warning text-dark"}`}
            onClick={() => setFilterRead("unread")}
          >
            غير مقروءة ({unreadCount})
          </button>
          <button
            className={`btn btn-sm ${filterRead === "read" ? "btn-success" : "btn-outline-success"}`}
            onClick={() => setFilterRead("read")}
          >
            المقروءة ({notifications.length - unreadCount})
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="nb-card p-3 shadow-sm">
        {filtered.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-bell-slash fs-2 d-block mb-2 text-muted" />
            لا توجد إشعارات مطابقة
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {filtered.map((item) => (
              <div
                key={item.id}
                className={`p-3 rounded-3 border transition d-flex align-items-start justify-content-between gap-3 ${
                  item.read ? "bg-white" : "bg-primary-subtle border-primary"
                }`}
              >
                <div className="d-flex align-items-start gap-3">
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center ${
                      item.type === "request"
                        ? "bg-danger text-white"
                        : item.type === "bed"
                        ? "bg-success text-white"
                        : "bg-primary text-white"
                    }`}
                    style={{ width: "38px", height: "38px", minWidth: "38px" }}
                  >
                    <i
                      className={`bi ${
                        item.type === "request"
                          ? "bi-inbox-fill"
                          : item.type === "bed"
                          ? "bi-heart-pulse-fill"
                          : "bi-info-circle-fill"
                      }`}
                    />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <h4 className="fw-bold fs-6 mb-0 text-dark">{item.title}</h4>
                      {!item.read && <span className="badge bg-danger fs-xs">جديد</span>}
                    </div>
                    <p className="text-muted mb-1 fs-sm">{item.message}</p>
                    <small className="text-muted fs-xs">
                      <i className="bi bi-clock me-1 ms-1" />
                      {item.createdAt}
                    </small>
                  </div>
                </div>
                {!item.read && (
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => handleMarkAsRead(item.id)}
                  >
                    تحديد كمقروء
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
