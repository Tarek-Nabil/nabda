// Nabda Platform Context & Unified Reactive State (Frontend Multi-Role Architecture)
import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import {
  STORAGE_KEYS,
  getStoredHospitals,
  saveStoredHospitals,
  getStoredBeds,
  saveStoredBeds,
  getStoredAccounts,
  saveStoredAccounts,
  getStoredApplications,
  saveStoredApplications,
  getStoredRequests,
  saveStoredRequests,
  findMatchingPendingRequest,
  getStoredReviews,
  saveStoredReviews,
  getStoredSettings,
  saveStoredSettings,
  getStoredActivity,
  logPlatformActivity,
  subscribeDataChange,
  notifyDataChange,
} from "../services/storage";
import {
  INITIAL_HOSPITALS_EXTENDED,
  INITIAL_ACCOUNTS,
  INITIAL_APPLICATIONS,
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_RECENT_ACTIVITY,
} from "../utils/mockData";
import { seedBeds, seedReviews, EQUIPMENT_OPTIONS } from "../utils/constants";

const PlatformContext = createContext(null);

export function PlatformProvider({ children }) {
  // 1. Unified State Collections initialized from persistent storage
  const [hospitals, setHospitals] = useState(getStoredHospitals);
  const [beds, setBeds] = useState(getStoredBeds);
  const [accounts, setAccounts] = useState(getStoredAccounts);
  const [applications, setApplications] = useState(getStoredApplications);
  const [requests, setRequests] = useState(getStoredRequests);
  const [reviews, setReviews] = useState(getStoredReviews);
  const [settings, setSettings] = useState(getStoredSettings);
  const [activities, setActivities] = useState(getStoredActivity);

  // Active Hospital for Hospital Management Portal Isolation
  const [activeHospitalId, setActiveHospitalId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_HOSPITAL_ID) || "minya-intl";
    } catch {
      return "minya-intl";
    }
  });

  // Active Role Context ("PATIENT" | "SUPER_ADMIN" | "HOSPITAL_ADMIN" | "HOSPITAL_STAFF")
  const [activeRole, setActiveRole] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE) || "PATIENT";
    } catch {
      return "PATIENT";
    }
  });

  const didMountRef = useRef({
    hospitals: false,
    beds: false,
    accounts: false,
    applications: false,
    requests: false,
    reviews: false,
    settings: false,
  });

  const suppressSaveRef = useRef({
    hospitals: false,
    beds: false,
    accounts: false,
    applications: false,
    requests: false,
    reviews: false,
    settings: false,
  });

  // Sync state with storage changes triggered externally (e.g., patient requests from apiService or other tabs)
  useEffect(() => {
    const syncSlice = (key, getter, setter) => {
      const next = getter();
      setter((prev) => {
        if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
        suppressSaveRef.current[key] = true;
        return next;
      });
    };

    const unsubscribe = subscribeDataChange(() => {
      syncSlice("hospitals", getStoredHospitals, setHospitals);
      syncSlice("beds", getStoredBeds, setBeds);
      syncSlice("requests", getStoredRequests, setRequests);
      syncSlice("reviews", getStoredReviews, setReviews);
      syncSlice("accounts", getStoredAccounts, setAccounts);
      syncSlice("applications", getStoredApplications, setApplications);
      syncSlice("settings", getStoredSettings, setSettings);
      setActivities((prev) => {
        const next = getStoredActivity();
        return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
      });
    });
    return unsubscribe;
  }, []);

  // Sync to LocalStorage on internal state changes (skip initial mount & external syncs)
  useEffect(() => {
    if (!didMountRef.current.hospitals) {
      didMountRef.current.hospitals = true;
      return;
    }
    if (suppressSaveRef.current.hospitals) {
      suppressSaveRef.current.hospitals = false;
      return;
    }
    saveStoredHospitals(hospitals);
  }, [hospitals]);

  useEffect(() => {
    if (!didMountRef.current.beds) {
      didMountRef.current.beds = true;
      return;
    }
    if (suppressSaveRef.current.beds) {
      suppressSaveRef.current.beds = false;
      return;
    }
    saveStoredBeds(beds);
  }, [beds]);

  useEffect(() => {
    if (!didMountRef.current.accounts) {
      didMountRef.current.accounts = true;
      return;
    }
    if (suppressSaveRef.current.accounts) {
      suppressSaveRef.current.accounts = false;
      return;
    }
    saveStoredAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    if (!didMountRef.current.applications) {
      didMountRef.current.applications = true;
      return;
    }
    if (suppressSaveRef.current.applications) {
      suppressSaveRef.current.applications = false;
      return;
    }
    saveStoredApplications(applications);
  }, [applications]);

  useEffect(() => {
    if (!didMountRef.current.requests) {
      didMountRef.current.requests = true;
      return;
    }
    if (suppressSaveRef.current.requests) {
      suppressSaveRef.current.requests = false;
      return;
    }
    saveStoredRequests(requests);
  }, [requests]);

  useEffect(() => {
    if (!didMountRef.current.reviews) {
      didMountRef.current.reviews = true;
      return;
    }
    if (suppressSaveRef.current.reviews) {
      suppressSaveRef.current.reviews = false;
      return;
    }
    saveStoredReviews(reviews);
  }, [reviews]);

  useEffect(() => {
    if (!didMountRef.current.settings) {
      didMountRef.current.settings = true;
      return;
    }
    if (suppressSaveRef.current.settings) {
      suppressSaveRef.current.settings = false;
      return;
    }
    saveStoredSettings(settings);
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_HOSPITAL_ID, activeHospitalId);
    } catch {}
  }, [activeHospitalId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, activeRole);
    } catch {}
  }, [activeRole]);

  // Helper log activity
  const logActivity = (text, type = "info", meta = {}) => {
    const updated = logPlatformActivity(text, type, meta);
    setActivities(updated);
  };

  // ==========================================
  // Super Admin Actions
  // ==========================================
  const addHospital = (hospitalData) => {
    const id = "hosp-" + Date.now();
    const newHosp = {
      id,
      status: "active",
      verified: false,
      minutesAgo: 1,
      stale: false,
      departments: ["الطوارئ", "العناية المركزة", "الإقامة الداخلية"],
      ...hospitalData,
    };
    setHospitals((prev) => [newHosp, ...prev]);
    logActivity(`تمت إضافة صرح طبي جديد: ${newHosp.name}`, "hospital");
    return newHosp;
  };

  const updateHospital = (id, updatedFields) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === id ? { ...h, ...updatedFields } : h))
    );
    logActivity(`تم تعديل بيانات المستشفى: ${id}`, "hospital");
  };

  const toggleHospitalStatus = (id) => {
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id === id) {
          const nextStatus = h.status === "active" ? "inactive" : "active";
          logActivity(
            `تم تغيير حالة ${h.name} إلى ${nextStatus === "active" ? "مفعل" : "معطل"}`,
            "hospital"
          );
          return { ...h, status: nextStatus };
        }
        return h;
      })
    );
  };

  const addAccount = (accountData) => {
    const newAcc = {
      id: "acc-" + Date.now(),
      createdAt: new Date().toISOString().split("T")[0],
      tempPasswordPlaceholder: "••••••••••••",
      lastLogin: "لم يسجل بعد",
      ...accountData,
    };
    setAccounts((prev) => [newAcc, ...prev]);
    logActivity(`تم إنشاء حساب جديد: ${newAcc.ownerName} (${newAcc.email})`, "account");
    return newAcc;
  };

  const toggleAccountStatus = (id) => {
    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id === id) {
          const nextStatus = acc.status === "active" ? "disabled" : "active";
          return { ...acc, status: nextStatus };
        }
        return acc;
      })
    );
  };

  const approveApplication = (appId) => {
    const app = applications.find((a) => a.id === appId);
    if (!app) return;
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: "approved" } : a))
    );
    // Automatically register as active hospital
    addHospital({
      name: app.hospitalName,
      nameEn: app.hospitalNameEn || app.hospitalName,
      type: app.type,
      governorate: app.governorate,
      area: app.area,
      phone: app.phone,
      email: app.email,
      address: `مركز ${app.area}، محافظة ${app.governorate}`,
      description: app.notes || "مستشفى معتمد من قبل إدارة المنصة",
    });
    logActivity(`تمت الموافقة على طلب انضمام: ${app.hospitalName}`, "hospital");
  };

  const rejectApplication = (appId, reason = "") => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: "rejected", rejectReason: reason } : a))
    );
    logActivity(`تم رفض طلب الانضمام رقم ${appId}`, "hospital");
  };

  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    logActivity("تم تحديث إعدادات المنصة المركزية", "settings");
  };

  // ==========================================
  // Hospital Portal Actions (Isolated to activeHospitalId)
  // ==========================================
  const activeHospital = hospitals.find((h) => h.id === activeHospitalId) || hospitals[0];
  const activeHospitalBeds = beds.filter((b) => b.hospitalId === activeHospitalId);
  const activeHospitalRequests = requests.filter((r) => r.hospitalId === activeHospitalId);

  const addBedToHospital = (hospitalId, bedData) => {
    const eqFlags = {};
    for (const eq of EQUIPMENT_OPTIONS) {
      eqFlags[eq.key] = !!bedData[eq.key];
    }
    const newBed = {
      id: `${hospitalId}:${bedData.number}`,
      hospitalId,
      number: bedData.number,
      type: bedData.type,
      ...eqFlags,
      status: bedData.status || "available",
      department: bedData.department || "قسم الرعاية الحرجة",
      roomNumber: bedData.roomNumber || "غرفة عامة",
      updatedAt: new Date().toISOString(),
    };
    setBeds((prev) => [newBed, ...prev]);
    logActivity(`إضافة سرير ${newBed.number} في ${hospitalId}`, "bed");
    return newBed;
  };

  const updateBedStatus = (bedId, newStatus) => {
    setBeds((prev) =>
      prev.map((b) => (b.id === bedId ? { ...b, status: newStatus, updatedAt: new Date().toISOString() } : b))
    );
    logActivity(`تحديث حالة سرير: ${bedId} إلى ${newStatus}`, "bed");
  };

  const updateBulkBedStatus = (bedIds, newStatus) => {
    if (!Array.isArray(bedIds) || bedIds.length === 0) return;
    const now = new Date().toISOString();
    setBeds((prev) =>
      prev.map((b) => (bedIds.includes(b.id) ? { ...b, status: newStatus, updatedAt: now } : b))
    );
    logActivity(`تحديث جماعي لـ ${bedIds.length} سرير إلى حالة: ${newStatus}`, "bed");
  };

  const approvePatientRequest = (ref) => {
    const req = requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");

    // Find available bed of requested type (or any available bed if type is unknown)
    const isUnknownType = !req.bedType || req.bedType === "unknown" || req.bedType === "all";
    const candidateBed = beds.find(
      (b) => b.hospitalId === req.hospitalId && (isUnknownType || b.type === req.bedType) && b.status === "available"
    );
    if (!candidateBed) {
      throw new Error("عفواً، لا يوجد سرير شاغر متاح حالياً من هذا النوع في المستشفى");
    }

    // Reserve bed
    updateBedStatus(candidateBed.id, "reserved");

    // Update request: Official confirmation without automatic expiration policies
    setRequests((prev) =>
      prev.map((r) =>
        r.ref === ref
          ? {
              ...r,
              status: "approved",
              bedId: candidateBed.id,
              confirmedAt: new Date().toISOString(),
              confirmationNote: "تم تأكيد الحجز رسمياً وتخصيص السرير من قِبل إدارة الصرح الطبي",
            }
          : r
      )
    );

    logActivity(`موافقة على طلب الحجز #${ref} وتخصيص السرير ${candidateBed.number} (حجز مؤكد)`, "request", {
      operationType: "request_approve",
      hospitalId: req.hospitalId,
      prevState: "pending",
      newState: "approved",
    });
    return { request: req, allocatedBed: candidateBed };
  };

  const markPatientArrived = (ref) => {
    const req = requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");
    if (req.status !== "approved") {
      throw new Error("لا يمكن تسجيل وصول المريض إلا بعد اعتماد الحجز وتخصيص السرير");
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.ref === ref
          ? {
              ...r,
              status: "arrived",
              arrivedAt: new Date().toISOString(),
            }
          : r
      )
    );

    logActivity(`تسجيل وصول المريض ${req.patientName} للصرح الطبي بالطلب #${ref}`, "request", {
      operationType: "patient_arrival",
      hospitalId: req.hospitalId,
      prevState: "approved",
      newState: "arrived",
    });
    return { success: true };
  };

  const admitPatient = (ref) => {
    const req = requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");
    if (req.status !== "approved" && req.status !== "arrived") {
      throw new Error("لا يمكن تسكين المريض إلا بعد اعتماد الطلب وحجز السرير");
    }

    // Actual Admission: Bed transitions from "reserved" to "occupied"
    if (req.bedId) {
      updateBedStatus(req.bedId, "occupied");
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.ref === ref
          ? {
              ...r,
              status: "admitted",
              admittedAt: new Date().toISOString(),
            }
          : r
      )
    );

    logActivity(`تسكين المريض ${req.patientName} بالسرير فعلياً (إدخال سريري نهائي)`, "request", {
      operationType: "patient_admission",
      hospitalId: req.hospitalId,
      prevState: req.status,
      newState: "admitted",
    });
    return { success: true };
  };

  const rejectPatientRequest = (ref, reason = "عفواً لا يتوفر سرير شاغر حالياً") => {
    const req = requests.find((r) => r.ref === ref);
    if (req && req.bedId) {
      // Free reserved bed back to available
      updateBedStatus(req.bedId, "available");
    }

    setRequests((prev) =>
      prev.map((r) => (r.ref === ref ? { ...r, status: "rejected", rejectReason: reason } : r))
    );
    logActivity(`اعتذار عن طلب الحجز #${ref}: ${reason}`, "request", {
      operationType: "request_reject",
      hospitalId: req?.hospitalId,
      prevState: req?.status,
      newState: "rejected",
    });
  };

  // ==========================================
  // Patient Portal Actions
  // ==========================================
  const submitPatientRequest = (requestData) => {
    const targetHospital = hospitals.find((h) => h.id === requestData.hospitalId);
    if (!targetHospital || targetHospital.status === "inactive") {
      throw new Error("عفواً، هذا الصرح الطبي معطل حالياً من قِبل إدارة المنظومة ولا يستقبل طلبات جديدة.");
    }

    // Prevent duplicate active pending requests
    const existingPending = findMatchingPendingRequest(
      requestData.hospitalId,
      requestData.phone,
      requestData.bedType
    );
    if (existingPending) {
      const error = new Error(
        `يوجد طلب حجز نشط بالفعل لهذا المريض في نفس المستشفى برقم مرجعي (${existingPending.ref}). يمكنك متابعة حالة الطلب القائم.`
      );
      error.code = "DUPLICATE_ACTIVE_REQUEST";
      error.existingRef = existingPending.ref;
      throw error;
    }

    const stamp = `${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}`;
    const seq = String(requests.length + 1).padStart(3, "0");
    const ref = `NBD-${stamp}-${seq}`;

    const newReq = {
      id: "req-" + Date.now(),
      ref,
      status: "pending",
      createdAt: new Date().toISOString(),
      ...requestData,
    };

    setRequests((prev) => [newReq, ...prev]);
    logActivity(`طلب حجز جديد #${ref} لمريض: ${newReq.patientName}`, "request");
    return newReq;
  };

  const resetAllPlatformData = () => {
    setHospitals(INITIAL_HOSPITALS_EXTENDED);
    setBeds(seedBeds());
    setAccounts(INITIAL_ACCOUNTS);
    setApplications(INITIAL_APPLICATIONS);
    setRequests([]);
    setReviews(seedReviews());
    setSettings(INITIAL_PLATFORM_SETTINGS);
    setActivities(INITIAL_RECENT_ACTIVITY);
    try {
      localStorage.clear();
    } catch {}
    notifyDataChange({ type: "PLATFORM_RESET" });
  };

  return (
    <PlatformContext.Provider
      value={{
        // Data Collections
        hospitals,
        beds,
        accounts,
        applications,
        requests,
        reviews,
        settings,
        activities,
        // Active role & hospital
        activeRole,
        setActiveRole,
        activeHospitalId,
        setActiveHospitalId,
        activeHospital,
        activeHospitalBeds,
        activeHospitalRequests,
        // Admin Methods
        addHospital,
        updateHospital,
        toggleHospitalStatus,
        addAccount,
        toggleAccountStatus,
        approveApplication,
        rejectApplication,
        updateSettings,
        // Hospital Methods
        addBedToHospital,
        updateBedStatus,
        updateBulkBedStatus,
        approvePatientRequest,
        markPatientArrived,
        admitPatient,
        rejectPatientRequest,
        // Patient Methods
        submitPatientRequest,
        resetAllPlatformData,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error("usePlatform must be used within PlatformProvider");
  return ctx;
}
