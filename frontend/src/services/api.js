// Nabda Frontend API Client & Resilient Unified Store Layer (JavaScript Only)
import axios from "axios";
import { AREAS, EQUIPMENT_OPTIONS } from "../utils/constants";
import { calcReviewStats } from "../utils/helpers";
import {
  getStoredHospitals,
  saveStoredHospitals,
  getStoredBeds,
  saveStoredBeds,
  getStoredRequests,
  saveStoredRequests,
  findMatchingPendingRequest,
  getStoredReviews,
  saveStoredReviews,
  getStoredAccounts,
  saveStoredAccounts,
  getStoredComplaints,
  saveStoredComplaints,
  getStoredNotifications,
  saveStoredNotifications,
  logPlatformActivity,
  notifyDataChange,
} from "./storage";

const HAS_BACKEND_API = Boolean(import.meta.env.VITE_API_URL);
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 3000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (!HAS_BACKEND_API) {
    return Promise.reject(new Error("FRONTEND_DEMO_MODE"));
  }
  const token = localStorage.getItem("nabda_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  // ==========================================
  // Hospitals & Public Search
  // ==========================================
  async getHospitals(includeInactive = false) {
    try {
      const res = await apiClient.get("/hospitals");
      return includeInactive ? res.data : res.data.filter((h) => h.status !== "inactive");
    } catch (err) {
      // Unified frontend demo store
      const all = getStoredHospitals();
      return includeInactive ? all : all.filter((h) => h.status === "active");
    }
  },

  async getHospitalDetails(id) {
    try {
      const res = await apiClient.get(`/hospitals/${id}`);
      return res.data;
    } catch (err) {
      const hospitals = getStoredHospitals();
      const hospital = hospitals.find((h) => h.id === id) || hospitals[0];
      const beds = getStoredBeds().filter((b) => b.hospitalId === hospital.id);
      const reviews = getStoredReviews().filter((r) => r.hospitalId === hospital.id);
      const stats = calcReviewStats(reviews);
      return { ...hospital, beds, reviews, stats };
    }
  },

  async searchBeds(filters) {
    try {
      const res = await apiClient.get("/beds/search", { params: filters });
      return res.data;
    } catch (err) {
      // Unified frontend demo store - active hospitals only
      const hospitals = getStoredHospitals().filter((h) => h.status === "active");
      const beds = getStoredBeds();
      const reviews = getStoredReviews();
      const out = [];

      for (const h of hospitals) {
        if (filters.area && filters.area !== "all" && h.area !== filters.area) continue;

        const isUnknownType = !filters.type || filters.type === "unknown" || filters.type === "all";

        const matching = beds.filter(
          (b) =>
            b.hospitalId === h.id &&
            (isUnknownType || b.type === filters.type) &&
            EQUIPMENT_OPTIONS.every((eq) => !filters[eq.key] || Boolean(b[eq.key]))
        );

        if (matching.length === 0) continue;

        // ONLY "available" beds count towards availability
        const available = matching.filter((b) => b.status === "available").length;
        const typeBeds = beds.filter((b) => b.hospitalId === h.id && (isUnknownType || b.type === filters.type));
        const hReviews = reviews.filter((r) => r.hospitalId === h.id);
        const stats = calcReviewStats(hReviews);

        const equipmentMap = {};
        for (const eq of EQUIPMENT_OPTIONS) {
          equipmentMap[eq.key] = typeBeds.some((b) => Boolean(b[eq.key]));
        }

        let status = "available";
        if (available === 0) status = "full";
        else if (h.stale) status = "pending";
        else if (available === 1) status = "one";

        out.push({
          hospital: h,
          available,
          status,
          hasOxygen: Boolean(equipmentMap.oxygen),
          hasVentilator: Boolean(equipmentMap.ventilator),
          equipmentMap,
          rating: stats.count > 0 ? { avg: stats.avg, count: stats.count } : undefined,
        });
      }

      const fullLast = (r) => (r.status === "full" ? 1 : 0);
      out.sort((a, b) => {
        const diff = fullLast(a) - fullLast(b);
        if (diff) return diff;
        if (filters.sort === "beds") return b.available - a.available;
        const areaA = filters.area !== "all" && a.hospital.area === filters.area ? 0 : AREAS.indexOf(a.hospital.area) + 1;
        const areaB = filters.area !== "all" && b.hospital.area === filters.area ? 0 : AREAS.indexOf(b.hospital.area) + 1;
        return areaA - areaB;
      });

      return out;
    }
  },

  // ==========================================
  // Bed Requests & Patient Lifecycle
  // ==========================================
  async createRequest(requestData) {
    try {
      const res = await apiClient.post("/requests", requestData);
      return res.data;
    } catch (err) {
      const hospitals = getStoredHospitals();
      const hospital = hospitals.find((h) => h.id === requestData.hospitalId);

      // 1. Verify that hospital is active and eligible to receive requests
      if (!hospital || hospital.status === "inactive") {
        throw new Error("عفواً، هذا الصرح الطبي معطل حالياً من قِبل إدارة المنظومة ولا يستقبل طلبات جديدة.");
      }

      // 1.1 Prevent requests when bed availability is Unverified
      if (hospital.unverified === true) {
        throw new Error("عفواً، بيانات توفر الأسرة في هذا الصرح الطبي غير مؤكدة حالياً (Unverified) ولا يمكن تقديم طلب حجز قبل التحقق من الكادر الطبي.");
      }

      // 2. Prevent Duplicate Active Pending Requests (TC-DUP-01)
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

      const requests = getStoredRequests();
      const stamp = `${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}`;
      const seq = String(requests.length + 1).padStart(3, "0");
      const ref = `NBD-${stamp}-${seq}`;

      const newReq = {
        id: "req-" + Date.now(),
        ref,
        hospitalId: requestData.hospitalId,
        bedType: requestData.bedType,
        patientName: requestData.patientName,
        phone: requestData.phone,
        notes: requestData.notes || "",
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      requests.unshift(newReq);
      saveStoredRequests(requests);
      logPlatformActivity(`طلب حجز سرير جديد #${ref} لمريض: ${newReq.patientName}`, "request", {
        user: newReq.patientName,
        operationType: "request_create",
        hospitalId: newReq.hospitalId,
        newState: "pending",
      });
      return { request: newReq, ref };
    }
  },

  async getRequestByRef(ref) {
    try {
      const res = await apiClient.get(`/requests/${ref}`);
      return res.data;
    } catch (err) {
      const requests = getStoredRequests();
      const req = requests.find((r) => r.ref === ref);
      if (!req) return null;
      const hospitals = getStoredHospitals();
      const hospital = hospitals.find((h) => h.id === req.hospitalId);
      return { ...req, hospital };
    }
  },

  async getAllRequests() {
    try {
      const res = await apiClient.get("/requests");
      return res.data;
    } catch (err) {
      return getStoredRequests();
    }
  },

  // ==========================================
  // Hospital Operations & Beds
  // ==========================================
  async getDashboardData(hospitalId) {
    try {
      const res = await apiClient.get(`/dashboard/${hospitalId}`);
      return res.data;
    } catch (err) {
      const hospitals = getStoredHospitals();
      const hid = hospitalId || hospitals[0]?.id || "minya-intl";
      const h = hospitals.find((x) => x.id === hid) || hospitals[0];
      const hBeds = getStoredBeds().filter((b) => b.hospitalId === hid);
      const hRequests = getStoredRequests().filter((r) => r.hospitalId === hid);
      const hReviews = getStoredReviews().filter((r) => r.hospitalId === hid);
      const revStats = calcReviewStats(hReviews);

      const kpis = {
        totalBeds: hBeds.length,
        availableBeds: hBeds.filter((b) => b.status === "available").length,
        occupiedBeds: hBeds.filter((b) => b.status === "occupied").length,
        reservedBeds: hBeds.filter((b) => b.status === "reserved").length,
        cleaningBeds: hBeds.filter((b) => b.status === "cleaning").length,
        pendingRequests: hRequests.filter((r) => r.status === "pending").length,
        avgRating: revStats.avg,
      };

      return { hospital: h, beds: hBeds, requests: hRequests, reviews: hReviews, kpis };
    }
  },

  async updateBedStatus(bedId, status, actor = null) {
    try {
      const res = await apiClient.patch(`/beds/${bedId}/status`, { status });
      return res.data;
    } catch (err) {
      const beds = getStoredBeds();
      const bed = beds.find((b) => b.id === bedId);
      if (bed) {
        const prevStatus = bed.status;
        bed.status = status;
        bed.updatedAt = new Date().toISOString();
        saveStoredBeds(beds);
        logPlatformActivity(`تحديث حالة سرير: ${bedId} من ${prevStatus} إلى ${status}`, "bed", {
          user: actor?.name || "كادر التمريض/الاستقبال",
          operationType: "bed_status_update",
          hospitalId: bed.hospitalId,
          prevState: prevStatus,
          newState: status,
        });
      }
      return bed;
    }
  },

  async addBed(hospitalId, bedData, actor = null) {
    try {
      const res = await apiClient.post(`/hospitals/${hospitalId}/beds`, bedData);
      return res.data;
    } catch (err) {
      const beds = getStoredBeds();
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
      beds.unshift(newBed);
      saveStoredBeds(beds);
      logPlatformActivity(`إضافة سرير جديد ${newBed.number} في ${hospitalId}`, "bed", {
        user: actor?.name || "مدير المستشفى",
        operationType: "bed_create",
        hospitalId,
        newState: newBed.status,
      });
      return newBed;
    }
  },

  async approveRequest(ref, actor = null) {
    try {
      const res = await apiClient.post(`/requests/${ref}/approve`);
      return res.data;
    } catch (err) {
      const requests = getStoredRequests();
      const req = requests.find((r) => r.ref === ref);
      if (!req) throw new Error("طلب الحجز غير موجود");

      const beds = getStoredBeds();
      // Ensure candidate bed strictly belongs to the requested hospital and is currently available
      const isUnknownType = !req.bedType || req.bedType === "unknown" || req.bedType === "all";
      const candidate = beds.find(
        (b) => b.hospitalId === req.hospitalId && (isUnknownType || b.type === req.bedType) && b.status === "available"
      );
      if (!candidate) throw new Error("عفواً، لا يتوفر سرير شاغر متاح حالياً من هذا النوع في المستشفى");

      const prevBedStatus = candidate.status;
      candidate.status = "reserved";
      candidate.updatedAt = new Date().toISOString();
      saveStoredBeds(beds);

      const prevReqStatus = req.status;
      req.status = "approved";
      req.bedId = candidate.id;
      req.confirmedAt = new Date().toISOString();
      saveStoredRequests(requests);

      logPlatformActivity(`موافقة على طلب الحجز #${ref} وتخصيص السرير ${candidate.number} (حجز مؤكد)`, "request", {
        user: actor?.name || "كادر الاستقبال",
        operationType: "request_approve",
        hospitalId: req.hospitalId,
        prevState: prevReqStatus,
        newState: "approved",
      });
      return { success: true, request: req, allocatedBed: candidate };
    }
  },

  async markPatientArrived(ref, actor = null) {
    const requests = getStoredRequests();
    const req = requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");
    if (req.status !== "approved") {
      throw new Error("لا يمكن تسجيل وصول المريض إلا بعد الموافقة وتخصيص السرير أولاً");
    }

    const prevStatus = req.status;
    req.status = "arrived";
    req.arrivedAt = new Date().toISOString();
    saveStoredRequests(requests);

    logPlatformActivity(`تسجيل وصول المريض ${req.patientName} للصرح الطبي بالطلب #${ref}`, "request", {
      user: actor?.name || "كادر الاستقبال",
      operationType: "patient_arrival",
      hospitalId: req.hospitalId,
      prevState: prevStatus,
      newState: "arrived",
    });
    return { success: true, request: req };
  },

  async admitPatient(ref, actor = null) {
    const requests = getStoredRequests();
    const req = requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");
    if (req.status !== "approved" && req.status !== "arrived") {
      throw new Error("لا يمكن تسكين المريض إلا بعد الموافقة وتخصيص السرير");
    }

    // Move allocated bed from "reserved" to "occupied" (Actual Clinical Admission)
    const beds = getStoredBeds();
    const bed = beds.find((b) => b.id === req.bedId && b.hospitalId === req.hospitalId);
    if (bed) {
      bed.status = "occupied";
      bed.updatedAt = new Date().toISOString();
      saveStoredBeds(beds);
    }

    const prevStatus = req.status;
    req.status = "admitted";
    req.admittedAt = new Date().toISOString();
    saveStoredRequests(requests);

    logPlatformActivity(`تسكين المريض ${req.patientName} فعلياً بالسرير ${bed?.number || req.bedId} (إدخال سريري نهائي)`, "request", {
      user: actor?.name || "طاقم التمريض/الطوارئ",
      operationType: "patient_admission",
      hospitalId: req.hospitalId,
      prevState: prevStatus,
      newState: "admitted",
    });
    return { success: true, request: req, bed };
  },

  async rejectRequest(ref, reason = "عفواً لا يتوفر سرير شاغر حالياً", actor = null) {
    try {
      const res = await apiClient.post(`/requests/${ref}/reject`);
      return res.data;
    } catch (err) {
      const requests = getStoredRequests();
      const req = requests.find((r) => r.ref === ref);
      if (req) {
        const prevStatus = req.status;
        req.status = "rejected";
        req.rejectReason = reason;

        // If a bed was previously reserved for this request, free it back to available
        if (req.bedId) {
          const beds = getStoredBeds();
          const bed = beds.find((b) => b.id === req.bedId);
          if (bed && bed.status === "reserved") {
            bed.status = "available";
            bed.updatedAt = new Date().toISOString();
            saveStoredBeds(beds);
          }
        }

        saveStoredRequests(requests);
        logPlatformActivity(`اعتذار عن طلب الحجز #${ref}: ${reason}`, "request", {
          user: actor?.name || "كادر الاستقبال",
          operationType: "request_reject",
          hospitalId: req.hospitalId,
          prevState: prevStatus,
          newState: "rejected",
        });
      }
      return { success: true, request: req };
    }
  },

  // ==========================================
  // Reviews & Feedback
  // ==========================================
  async addReview(reviewData) {
    try {
      const res = await apiClient.post("/reviews", reviewData);
      return res.data;
    } catch (err) {
      const reviews = getStoredReviews();
      const newRev = {
        id: "rev-" + Date.now(),
        createdAt: new Date().toISOString(),
        timeAgoText: "الآن",
        likes: 0,
        ...reviewData,
      };
      reviews.unshift(newRev);
      saveStoredReviews(reviews);
      return newRev;
    }
  },

  async likeReview(id) {
    try {
      const res = await apiClient.post(`/reviews/${id}/like`);
      return res.data;
    } catch (err) {
      const reviews = getStoredReviews();
      const rev = reviews.find((r) => r.id === id);
      if (rev) {
        rev.likes = (rev.likes || 0) + 1;
        saveStoredReviews(reviews);
      }
      return rev;
    }
  },

  // ==========================================
  // Auth & Roles Simulation
  // ==========================================
  async login(email, password) {
    try {
      const res = await apiClient.post("/auth/login", { email, password });
      return res.data;
    } catch (err) {
      const accounts = getStoredAccounts();
      const normEmail = (email || "").toLowerCase().trim();
      const match = accounts.find((a) => (a.email || "").toLowerCase().trim() === normEmail);

      let userRole = "PATIENT";
      let userName = "مستخدم تجريبي";
      let hospitalId = null;

      if (match) {
        let r = match.role;
        if (r === "HOSPITAL_ADMIN") r = "HOSPITAL_MANAGER";
        userRole = r;
        userName = match.ownerName || match.name;
        hospitalId = match.hospitalId || null;
      } else if (normEmail.includes("admin")) {
        userRole = "SUPER_ADMIN";
        userName = "مشرف المنظومة العام";
      } else if (normEmail.includes("staff")) {
        userRole = "HOSPITAL_STAFF";
        userName = "كادر استقبال وطوارئ";
        hospitalId = "minya-intl";
      } else if (normEmail.includes("manager") || normEmail.includes("doctor")) {
        userRole = "HOSPITAL_MANAGER";
        userName = "مدير المستشفى المناوب";
        hospitalId = "minya-intl";
      } else {
        userRole = "PATIENT";
        userName = "مواطن / مريض";
      }

      const mockUser = {
        id: match ? match.id : "u-" + Date.now(),
        name: userName,
        email: normEmail,
        role: userRole,
        hospitalId: hospitalId,
        department: match?.department || "",
      };

      const mockToken = "mock_jwt_token_" + Date.now();
      localStorage.setItem("nabda_token", mockToken);
      localStorage.setItem("nabda_user", JSON.stringify(mockUser));
      return { user: mockUser, token: mockToken };
    }
  },

  // ==========================================
  // Complaints & Feedback
  // ==========================================
  async getComplaints() {
    return getStoredComplaints();
  },

  async updateComplaintStatus(id, status, notes = "") {
    const list = getStoredComplaints();
    const item = list.find((c) => c.id === id);
    if (item) {
      item.status = status;
      if (notes) item.resolutionNotes = notes;
      saveStoredComplaints(list);
      logPlatformActivity(`تحديث حالة الشكوى #${id} إلى ${status}`, "system");
    }
    return item;
  },

  async submitComplaint(data) {
    const list = getStoredComplaints();
    const newComplaint = {
      id: "cmp-" + Date.now(),
      status: "pending",
      submittedAt: new Date().toISOString().replace("T", " ").substring(0, 16),
      resolutionNotes: "",
      ...data,
    };
    list.unshift(newComplaint);
    saveStoredComplaints(list);
    logPlatformActivity(`تقديم بلاغ/شكوى جديدة من ${data.patientName || "مواطن"}`, "system");
    return newComplaint;
  },

  // ==========================================
  // Notifications
  // ==========================================
  async getNotifications(hospitalId = null) {
    const list = getStoredNotifications();
    if (!hospitalId) return list;
    return list.filter((n) => n.hospitalId === hospitalId || !n.hospitalId);
  },

  async markNotificationAsRead(id) {
    const list = getStoredNotifications();
    const item = list.find((n) => n.id === id);
    if (item) {
      item.read = true;
      saveStoredNotifications(list);
    }
    return item;
  },

  async markAllNotificationsAsRead(hospitalId) {
    const list = getStoredNotifications();
    list.forEach((n) => {
      if (!hospitalId || n.hospitalId === hospitalId) {
        n.read = true;
      }
    });
    saveStoredNotifications(list);
    return list;
  },

  // ==========================================
  // Staff Management (Hospital Isolated)
  // ==========================================
  async getHospitalStaff(hospitalId) {
    const accounts = getStoredAccounts();
    return accounts.filter((a) => a.hospitalId === hospitalId);
  },

  async addHospitalStaff(staffData) {
    const accounts = getStoredAccounts();
    const newStaff = {
      id: "acc-staff-" + Date.now(),
      status: "active",
      createdAt: new Date().toISOString().substring(0, 10),
      lastLogin: "لم يسجل بعد",
      tempPasswordPlaceholder: "••••••••••••",
      ...staffData,
    };
    accounts.push(newStaff);
    saveStoredAccounts(accounts);
    logPlatformActivity(`إضافة كادر طبي جديد (${newStaff.ownerName})`, "account");
    return newStaff;
  },

  async toggleStaffStatus(id) {
    const accounts = getStoredAccounts();
    const staff = accounts.find((a) => a.id === id);
    if (staff) {
      staff.status = staff.status === "active" ? "suspended" : "active";
      saveStoredAccounts(accounts);
      logPlatformActivity(`تعديل حالة حساب الكادر ${staff.ownerName} إلى ${staff.status}`, "account");
    }
    return staff;
  },
};
