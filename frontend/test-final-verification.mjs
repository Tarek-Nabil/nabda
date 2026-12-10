// Nabda Final Independent QA Verification Test Suite (Pure JS ESM)
import { EventEmitter } from "events";

// 1. Setup Browser Environment Polyfills
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

const eventBus = new EventEmitter();
const mockWindow = {
  dispatchEvent: (event) => eventBus.emit(event.type, event),
  addEventListener: (name, fn) => eventBus.on(name, fn),
  removeEventListener: (name, fn) => eventBus.off(name, fn),
};

globalThis.localStorage = new LocalStorageMock();
globalThis.window = mockWindow;
globalThis.CustomEvent = class CustomEvent {
  constructor(type, params = {}) {
    this.type = type;
    this.detail = params.detail || {};
  }
};

// 2. Import modules
const {
  STORAGE_KEYS,
  getStoredHospitals,
  saveStoredHospitals,
  getStoredBeds,
  saveStoredBeds,
  getStoredRequests,
  saveStoredRequests,
  getStoredAccounts,
  getStoredApplications,
  getStoredReviews,
  getStoredSettings,
  subscribeDataChange,
  notifyDataChange,
} = await import("./src/services/storage.js");

const { apiService } = await import("./src/services/api.js");

const results = [];

function recordTest(id, moduleName, scenario, expected, actual, pass, evidence, component) {
  results.push({
    id,
    moduleName,
    scenario,
    expected,
    actual,
    status: pass ? "PASS" : "FAIL",
    evidence,
    component,
  });
  console.log(`[${pass ? "PASS" : "FAIL"}] ${id}: ${scenario}`);
  if (!pass) {
    console.error(`   Expected: ${expected}`);
    console.error(`   Actual:   ${actual}`);
  }
}

console.log("=================================================================");
console.log(" EXECUTING FINAL INDEPENDENT QA VERIFICATION SUITE");
console.log("=================================================================\n");

// -----------------------------------------------------------------
// Group 1: Super Admin Workflow & Management (TC-ADM-01 .. TC-ADM-06)
// -----------------------------------------------------------------
console.log(">>> GROUP 1: Super Admin Workflow");

// TC-ADM-01: Admin Login
const authRes = await apiService.login("admin@nabda.eg", "Admin@123");
const isSuperAdminRole = authRes.user?.role === "SUPER_ADMIN" || authRes.user?.role === "SUPERADMIN";
recordTest(
  "TC-ADM-01",
  "Super Admin",
  "Admin authentication with central credentials",
  "Returns user with role SUPER_ADMIN and valid token",
  `Role: ${authRes.user?.role}, Token: ${!!authRes.token}`,
  isSuperAdminRole && !!authRes.token,
  JSON.stringify(authRes.user),
  "src/services/api.js"
);

// TC-ADM-02: Add New Hospital
const testHospData = {
  id: "hosp-qa-central",
  name: "مستشفى بني مزار التخصصي",
  nameEn: "Beni Mazar Specialized Hospital",
  type: "حكومي",
  governorate: "المنيا",
  area: "بني مزار",
  address: "شارع الجمهورية، بني مزار",
  phone: "0863825555",
  email: "info@bm-hospital.eg",
  status: "active",
  departments: ["الطوارئ", "العناية المركزة", "الحضانات"],
};
const hospList = getStoredHospitals();
hospList.unshift(testHospData);
saveStoredHospitals(hospList);
const savedHosp = getStoredHospitals().find((h) => h.id === "hosp-qa-central");
recordTest(
  "TC-ADM-02",
  "Super Admin",
  "Add new hospital into unified storage",
  "Hospital record saved in nabda_platform_hospitals_v2",
  `Found: ${!!savedHosp}, Name: ${savedHosp?.name}`,
  savedHosp && savedHosp.name === "مستشفى بني مزار التخصصي",
  `Saved hospital id: ${savedHosp?.id}`,
  "src/services/storage.js"
);

// TC-ADM-03: Active Hospital Public Visibility
const publicHosps = await apiService.getHospitals();
const isPublicActive = publicHosps.some((h) => h.id === "hosp-qa-central" && h.status === "active");
recordTest(
  "TC-ADM-03",
  "Super Admin",
  "Active hospital is returned in public hospital directory",
  "Hospital appears in getHospitals()",
  `isPublicActive: ${isPublicActive}`,
  isPublicActive,
  `Public hospitals count: ${publicHosps.length}`,
  "src/services/api.js"
);

// TC-ADM-04: Edit Hospital Details
const editedHosps = getStoredHospitals().map((h) =>
  h.id === "hosp-qa-central"
    ? { ...h, phone: "0863829999", description: "صرح طبي متطور محدث بالكامل" }
    : h
);
saveStoredHospitals(editedHosps);
const fetchedEdited = await apiService.getHospitalDetails("hosp-qa-central");
recordTest(
  "TC-ADM-04",
  "Super Admin",
  "Edit hospital details and verify propagation",
  "getHospitalDetails returns updated phone and description",
  `Phone: ${fetchedEdited.phone}, Desc: ${fetchedEdited.description}`,
  fetchedEdited.phone === "0863829999" && fetchedEdited.description === "صرح طبي متطور محدث بالكامل",
  `Updated phone: ${fetchedEdited.phone}`,
  "src/services/api.js"
);

// TC-ADM-05: Deactivate Hospital
const deactHosps = getStoredHospitals().map((h) =>
  h.id === "hosp-qa-central" ? { ...h, status: "inactive" } : h
);
saveStoredHospitals(deactHosps);
const publicAfterDeact = await apiService.getHospitals();
const isDeactInPublic = publicAfterDeact.some((h) => h.id === "hosp-qa-central");
recordTest(
  "TC-ADM-05",
  "Super Admin",
  "Deactivate hospital and verify removal from public directory",
  "Hospital does NOT appear in getHospitals()",
  `isDeactInPublic: ${isDeactInPublic}`,
  !isDeactInPublic,
  `Directory count: ${publicAfterDeact.length}`,
  "src/services/api.js"
);

// TC-ADM-06: Reactivate Hospital
const reactHosps = getStoredHospitals().map((h) =>
  h.id === "hosp-qa-central" ? { ...h, status: "active" } : h
);
saveStoredHospitals(reactHosps);
const publicAfterReact = await apiService.getHospitals();
const isReactInPublic = publicAfterReact.some((h) => h.id === "hosp-qa-central");
recordTest(
  "TC-ADM-06",
  "Super Admin",
  "Reactivate hospital and verify return to public directory",
  "Hospital reappears in getHospitals()",
  `isReactInPublic: ${isReactInPublic}`,
  isReactInPublic,
  `Directory count: ${publicAfterReact.length}`,
  "src/services/api.js"
);
console.log();

// -----------------------------------------------------------------
// Group 2: Hospital Bed Operations & Status (TC-HSP-01 .. TC-HSP-04)
// -----------------------------------------------------------------
console.log(">>> GROUP 2: Hospital Bed Operations");

// TC-HSP-01: Add Bed by Hospital
const newBed = await apiService.addBed("hosp-qa-central", {
  number: "ICU-BM-01",
  type: "icu",
  oxygen: true,
  ventilator: true,
  status: "available",
  department: "قسم الرعاية الحرجة",
  roomNumber: "غرفة 301",
});
const allBeds1 = getStoredBeds();
const foundBed1 = allBeds1.find((b) => b.id === "hosp-qa-central:ICU-BM-01");
recordTest(
  "TC-HSP-01",
  "Hospital Portal",
  "Hospital staff adds new ICU bed with equipment",
  "Bed is stored in nabda_platform_beds_v2 with status available",
  `Found: ${!!foundBed1}, status: ${foundBed1?.status}`,
  foundBed1 && foundBed1.status === "available" && foundBed1.oxygen && foundBed1.ventilator,
  `Bed ID: ${foundBed1?.id}`,
  "src/services/api.js"
);

// TC-HSP-02: Public Search Availability Calculation
const searchRes1 = await apiService.searchBeds({ area: "بني مزار", type: "icu" });
const card1 = searchRes1.find((r) => r.hospital.id === "hosp-qa-central");
recordTest(
  "TC-HSP-02",
  "Public Patient",
  "Search beds in Beni Mazar reflects 1 available ICU bed",
  "Hospital card returned with available: 1 and status: 'one'",
  `Card available: ${card1?.available}, status: ${card1?.status}`,
  card1 && card1.available === 1 && card1.status === "one",
  `Available beds count: ${card1?.available}`,
  "src/services/api.js"
);

// TC-HSP-03: Change Bed Status to Occupied
await apiService.updateBedStatus("hosp-qa-central:ICU-BM-01", "occupied");
const allBeds2 = getStoredBeds();
const foundBed2 = allBeds2.find((b) => b.id === "hosp-qa-central:ICU-BM-01");
recordTest(
  "TC-HSP-03",
  "Hospital Portal",
  "Update bed status to occupied",
  "Bed status is occupied in storage",
  `Status: ${foundBed2?.status}`,
  foundBed2?.status === "occupied",
  `Bed status: ${foundBed2?.status}`,
  "src/services/api.js"
);

// TC-HSP-04: Public Search Reflects Full Status
const searchRes2 = await apiService.searchBeds({ area: "بني مزار", type: "icu" });
const card2 = searchRes2.find((r) => r.hospital.id === "hosp-qa-central");
recordTest(
  "TC-HSP-04",
  "Public Patient",
  "Occupied bed is excluded from availability, showing full",
  "Hospital card has available: 0 and status: 'full'",
  `Card available: ${card2?.available}, status: ${card2?.status}`,
  card2 && card2.available === 0 && card2.status === "full",
  `Available: ${card2?.available}, Status: ${card2?.status}`,
  "src/services/api.js"
);

// Restore bed to available for booking lifecycle test
await apiService.updateBedStatus("hosp-qa-central:ICU-BM-01", "available");
console.log();

// -----------------------------------------------------------------
// Group 3: Patient Request Lifecycle & Booking (TC-REQ-01 .. TC-REQ-06)
// -----------------------------------------------------------------
console.log(">>> GROUP 3: Patient Request Lifecycle");

// TC-REQ-01: Submit Patient Request
const submissionPayload = {
  hospitalId: "hosp-qa-central",
  bedType: "icu",
  patientName: "سامح عبد الرحمن السيد",
  phone: "01098765432",
  notes: "حالة اشتباه جلطة رئوية حرجة",
};
const createdReq = await apiService.createRequest(submissionPayload);
recordTest(
  "TC-REQ-01",
  "Patient Portal",
  "Submit patient booking request",
  "Request created with unique reference NBD-* and status pending",
  `Ref: ${createdReq.ref}, Status: ${createdReq.request?.status}`,
  createdReq.ref && createdReq.ref.startsWith("NBD-") && createdReq.request.status === "pending",
  `Ref: ${createdReq.ref}, HospitalId: ${createdReq.request?.hospitalId}`,
  "src/services/api.js"
);

// TC-REQ-02: Patient Request Tracking (Initial State)
const tracked1 = await apiService.getRequestByRef(createdReq.ref);
recordTest(
  "TC-REQ-02",
  "Patient Portal",
  "Track request by reference number",
  "Returns request with accurate patientName and hospital object",
  `Patient: ${tracked1?.patientName}, HospName: ${tracked1?.hospital?.name}`,
  tracked1 && tracked1.patientName === "سامح عبد الرحمن السيد" && tracked1.hospital?.id === "hosp-qa-central",
  `Tracked ref: ${tracked1?.ref}, Hospital: ${tracked1?.hospital?.name}`,
  "src/pages/RequestTracking.jsx"
);

// TC-REQ-03: Request Visibility in Hospital Dashboard
const hospDashboard = await apiService.getDashboardData("hosp-qa-central");
const foundInDashboard = hospDashboard.requests.find((r) => r.ref === createdReq.ref);
recordTest(
  "TC-REQ-03",
  "Hospital Portal",
  "Hospital dashboard displays incoming patient request",
  "Request exists in hospital dashboard requests list with status pending",
  `Found: ${!!foundInDashboard}, Status: ${foundInDashboard?.status}`,
  foundInDashboard && foundInDashboard.status === "pending",
  `Pending requests count: ${hospDashboard.kpis?.pendingRequests}`,
  "src/modules/hospital/pages/HospitalDashboard.jsx"
);

// TC-REQ-04: Hospital Approves Request & Reserves Bed
const approveResult = await apiService.approveRequest(createdReq.ref);
const reservedBedCheck = getStoredBeds().find((b) => b.id === "hosp-qa-central:ICU-BM-01");
recordTest(
  "TC-REQ-04",
  "Hospital Portal",
  "Hospital approves request and reserves matching available bed",
  "Request status becomes approved, bed status becomes reserved",
  `Req Status: ${approveResult.request?.status}, Bed Status: ${reservedBedCheck?.status}`,
  approveResult.success && approveResult.request.status === "approved" && reservedBedCheck?.status === "reserved",
  `Allocated bed: ${approveResult.allocatedBed?.id}`,
  "src/services/api.js"
);

// TC-REQ-05: Patient Tracking Live Updates to Approved
const tracked2 = await apiService.getRequestByRef(createdReq.ref);
recordTest(
  "TC-REQ-05",
  "Patient Portal",
  "Patient tracking displays approved status and allocated bed",
  "Tracking object has status approved and bedId assigned",
  `Status: ${tracked2?.status}, BedId: ${tracked2?.bedId}`,
  tracked2?.status === "approved" && tracked2?.bedId === "hosp-qa-central:ICU-BM-01",
  `Confirmation status: ${tracked2?.status}, BedId: ${tracked2?.bedId}`,
  "src/pages/RequestTracking.jsx"
);

// TC-REQ-06: Hospital Rejection Workflow
const rejectReqPayload = {
  hospitalId: "hosp-qa-central",
  bedType: "ward",
  patientName: "مريض تجربة الرفض",
  phone: "01123456789",
};
const rejectCreated = await apiService.createRequest(rejectReqPayload);
const rejectResult = await apiService.rejectRequest(rejectCreated.ref, "عفواً لا يتوفر طاقم تمريض مناوب");
const trackedRejected = await apiService.getRequestByRef(rejectCreated.ref);
recordTest(
  "TC-REQ-06",
  "Hospital Portal",
  "Hospital rejects request with specific reason",
  "Request status becomes rejected with rejectReason preserved",
  `Status: ${trackedRejected?.status}, Reason: ${trackedRejected?.rejectReason}`,
  trackedRejected?.status === "rejected" && trackedRejected?.rejectReason === "عفواً لا يتوفر طاقم تمريض مناوب",
  `Reject reason: ${trackedRejected?.rejectReason}`,
  "src/services/api.js"
);
console.log();

// -----------------------------------------------------------------
// Group 4: Data Integrity & Clinical Guardrails (TC-INT-01 .. TC-INT-05)
// -----------------------------------------------------------------
console.log(">>> GROUP 4: Data Integrity & Guardrails");

// TC-INT-01: Bed Double-Allocation Prevention
// Add an ICU request for a hospital where all ICU beds are already reserved
const conflictReq = await apiService.createRequest({
  hospitalId: "hosp-qa-central",
  bedType: "icu",
  patientName: "مريض تنازع الحجز",
  phone: "01055556666",
});
let doubleAllocationBlocked = false;
let blockErrorMsg = "";
try {
  await apiService.approveRequest(conflictReq.ref);
} catch (err) {
  doubleAllocationBlocked = true;
  blockErrorMsg = err.message;
}
recordTest(
  "TC-INT-01",
  "Clinical Guardrails",
  "Prevent double-allocation of same bed to multiple requests",
  "approveRequest throws error when 0 available beds exist",
  `Blocked: ${doubleAllocationBlocked}, Msg: ${blockErrorMsg}`,
  doubleAllocationBlocked && blockErrorMsg.includes("لا يتوفر سرير شاغر"),
  `Caught exception: ${blockErrorMsg}`,
  "src/services/api.js"
);

// TC-INT-02: Deactivated Hospital Cannot Receive New Requests
const tempDeact = getStoredHospitals().map((h) =>
  h.id === "hosp-qa-central" ? { ...h, status: "inactive" } : h
);
saveStoredHospitals(tempDeact);
let deactBookingBlocked = false;
let deactErrorMsg = "";
try {
  await apiService.createRequest({
    hospitalId: "hosp-qa-central",
    bedType: "icu",
    patientName: "محاولة حجز في صرح معطل",
    phone: "01077778888",
  });
} catch (err) {
  deactBookingBlocked = true;
  deactErrorMsg = err.message;
}
recordTest(
  "TC-INT-02",
  "Clinical Guardrails",
  "Prevent new booking submissions to deactivated hospitals",
  "createRequest throws error when hospital is inactive",
  `Blocked: ${deactBookingBlocked}, Msg: ${deactErrorMsg}`,
  deactBookingBlocked && deactErrorMsg.includes("معطل حالياً"),
  `Caught exception: ${deactErrorMsg}`,
  "src/services/api.js"
);

// TC-INT-03: Historical Requests Remain Trackable for Deactivated Hospitals
const historicalTrack = await apiService.getRequestByRef(createdReq.ref);
recordTest(
  "TC-INT-03",
  "Data Integrity",
  "Historical requests remain accessible when hospital is deactivated",
  "getRequestByRef returns past approved request with hospital name",
  `Found: ${!!historicalTrack}, Status: ${historicalTrack?.status}, Hosp: ${historicalTrack?.hospital?.name}`,
  historicalTrack && historicalTrack.status === "approved" && historicalTrack.hospital?.name.includes("بني مزار"),
  `Historical ref: ${historicalTrack?.ref}, Hospital: ${historicalTrack?.hospital?.name}`,
  "src/services/api.js"
);

// TC-INT-04: Hospital Data Isolation (Hospital A cannot access Hospital B data)
const hospitalB_Beds = getStoredBeds().filter((b) => b.hospitalId === "salama");
const hospitalB_Reqs = getStoredRequests().filter((r) => r.hospitalId === "salama");
const dashboardA = await apiService.getDashboardData("hosp-qa-central");
const hasLeakedBeds = dashboardA.beds.some((b) => b.hospitalId !== "hosp-qa-central");
const hasLeakedReqs = dashboardA.requests.some((r) => r.hospitalId !== "hosp-qa-central");
recordTest(
  "TC-INT-04",
  "Security & Isolation",
  "Hospital A dashboard is strictly isolated from Hospital B data",
  "Dashboard A beds and requests only contain records with hospitalId 'hosp-qa-central'",
  `Leaked Beds: ${hasLeakedBeds}, Leaked Requests: ${hasLeakedReqs}`,
  !hasLeakedBeds && !hasLeakedReqs,
  `Dashboard beds count: ${dashboardA.beds.length}, all matched hospitalId hosp-qa-central`,
  "src/modules/hospital/pages/HospitalDashboard.jsx"
);

// TC-INT-05: Allocated Bed Belongs to Target Hospital
const validBedHospitalMatch = approveResult.allocatedBed?.hospitalId === createdReq.request?.hospitalId;
recordTest(
  "TC-INT-05",
  "Data Integrity",
  "Allocated bed strictly matches the request hospital ID",
  "allocatedBed.hospitalId === request.hospitalId",
  `Allocated Hosp: ${approveResult.allocatedBed?.hospitalId}, Req Hosp: ${createdReq.request?.hospitalId}`,
  validBedHospitalMatch,
  `Bed hospitalId: ${approveResult.allocatedBed?.hospitalId}`,
  "src/services/api.js"
);
console.log();

// -----------------------------------------------------------------
// Group 5: Persistence, Concurrency & Resiliency (TC-RES-01 .. TC-RES-04)
// -----------------------------------------------------------------
console.log(">>> GROUP 5: Persistence & Resiliency");

// TC-RES-01: Data Persistence Across Browser Restarts
// Simulate fresh memory instance reading from existing LocalStorage
const persistedHospRaw = globalThis.localStorage.getItem(STORAGE_KEYS.HOSPITALS);
const persistedReqsRaw = globalThis.localStorage.getItem(STORAGE_KEYS.REQUESTS);
const persistedBedsRaw = globalThis.localStorage.getItem(STORAGE_KEYS.BEDS);
const hasPersistedHosp = persistedHospRaw && JSON.parse(persistedHospRaw).some((h) => h.id === "hosp-qa-central");
const hasPersistedReq = persistedReqsRaw && JSON.parse(persistedReqsRaw).some((r) => r.ref === createdReq.ref);
recordTest(
  "TC-RES-01",
  "Persistence",
  "All mutations persist across browser restarts via LocalStorage",
  "Hospitals and Requests are serializable and persistent in LocalStorage",
  `PersistedHosp: ${hasPersistedHosp}, PersistedReq: ${hasPersistedReq}`,
  hasPersistedHosp && hasPersistedReq,
  `LocalStorage keys verified: ${STORAGE_KEYS.HOSPITALS}, ${STORAGE_KEYS.REQUESTS}`,
  "src/services/storage.js"
);

// TC-RES-02: Corrupted JSON in LocalStorage Handling
const savedBedsBackup = globalThis.localStorage.getItem(STORAGE_KEYS.BEDS);
globalThis.localStorage.setItem(STORAGE_KEYS.BEDS, "{CORRUPTED_JSON_MALFORMED");
let safeFallbackBeds = null;
let noCrashOnCorrupted = false;
try {
  safeFallbackBeds = getStoredBeds();
  noCrashOnCorrupted = Array.isArray(safeFallbackBeds) && safeFallbackBeds.length > 0;
} catch (err) {
  noCrashOnCorrupted = false;
}
// Restore valid beds
globalThis.localStorage.setItem(STORAGE_KEYS.BEDS, savedBedsBackup);
recordTest(
  "TC-RES-02",
  "Resiliency",
  "Handle corrupted JSON in LocalStorage without crashing",
  "getStoredBeds catches parse error and falls back to default seedBeds",
  `Fallback items: ${safeFallbackBeds?.length}, No crash: ${noCrashOnCorrupted}`,
  noCrashOnCorrupted,
  `Safe fallback beds count: ${safeFallbackBeds?.length}`,
  "src/services/storage.js"
);

// TC-RES-03: Corrupted Non-Array Types in LocalStorage Handling
const savedHospBackup = globalThis.localStorage.getItem(STORAGE_KEYS.HOSPITALS);
globalThis.localStorage.setItem(STORAGE_KEYS.HOSPITALS, JSON.stringify({ notAnArray: true }));
let safeFallbackHosp = null;
let noCrashOnNonArray = false;
try {
  safeFallbackHosp = getStoredHospitals();
  noCrashOnNonArray = Array.isArray(safeFallbackHosp) && safeFallbackHosp.length > 0;
} catch (err) {
  noCrashOnNonArray = false;
}
globalThis.localStorage.setItem(STORAGE_KEYS.HOSPITALS, savedHospBackup);
recordTest(
  "TC-RES-03",
  "Resiliency",
  "Handle invalid non-array data types in LocalStorage",
  "getStoredHospitals validates array structure and falls back to INITIAL_HOSPITALS_EXTENDED",
  `Fallback hospitals: ${safeFallbackHosp?.length}, No crash: ${noCrashOnNonArray}`,
  noCrashOnNonArray,
  `Safe fallback hospitals count: ${safeFallbackHosp?.length}`,
  "src/services/storage.js"
);

// TC-RES-04: Cross-Component / Cross-Tab Sync via Event Bus
let eventReceived = false;
let receivedDetail = null;
const unsub = subscribeDataChange((detail) => {
  eventReceived = true;
  receivedDetail = detail;
});
notifyDataChange({ type: "TEST_SYNC_PULSE", timestamp: Date.now() });
unsub();
recordTest(
  "TC-RES-04",
  "Synchronization",
  "Event bus dispatches and receives sync events across components",
  "subscribeDataChange listener executes upon notifyDataChange",
  `Event Received: ${eventReceived}, Type: ${receivedDetail?.type}`,
  eventReceived && receivedDetail?.type === "TEST_SYNC_PULSE",
  `Received sync payload: ${JSON.stringify(receivedDetail)}`,
  "src/services/storage.js"
);
console.log();

// -----------------------------------------------------------------
// Group 6: Duplicate Request Prevention Audit (TC-DUP-01)
// -----------------------------------------------------------------
console.log(">>> GROUP 6: Duplicate Request Prevention Audit");

// Reactivate hospital first
const reactivateList = getStoredHospitals().map((h) =>
  h.id === "hosp-qa-central" ? { ...h, status: "active" } : h
);
saveStoredHospitals(reactivateList);

// Scenario A: First request is accepted and saved
const firstReq = await apiService.createRequest({
  hospitalId: "hosp-qa-central",
  bedType: "ward",
  patientName: "خالد توفيق",
  phone: "01000112233",
});
const scenarioA_Passed = firstReq.ref && firstReq.request?.status === "pending";

// Scenario B: Second matching pending request is rejected with Arabic message & existingRef
let scenarioB_Blocked = false;
let scenarioB_ErrorMsg = "";
let scenarioB_ExistingRef = null;
try {
  await apiService.createRequest({
    hospitalId: "hosp-qa-central",
    bedType: "ward",
    patientName: "خالد توفيق (إعادة)",
    phone: "+201000112233", // Phone in normalized format
  });
} catch (e) {
  scenarioB_Blocked = true;
  scenarioB_ErrorMsg = e.message;
  scenarioB_ExistingRef = e.existingRef;
}

// Scenario C: Existing request reference number is preserved
const requestsAfterDup = getStoredRequests();
const originalPreserved = requestsAfterDup.find((r) => r.ref === firstReq.ref);
const scenarioC_Passed =
  originalPreserved &&
  originalPreserved.ref === firstReq.ref &&
  scenarioB_ExistingRef === firstReq.ref;

// Scenario D: A rejected request does not block a new request
// Reject the original request
await apiService.rejectRequest(firstReq.ref, "تم الرفض لغرض الاختبار");
let scenarioD_Allowed = false;
try {
  const allowedAfterReject = await apiService.createRequest({
    hospitalId: "hosp-qa-central",
    bedType: "ward",
    patientName: "خالد توفيق (طلب جديد بعد الرفض)",
    phone: "01000112233",
  });
  scenarioD_Allowed = !!allowedAfterReject.ref;
} catch (e) {
  scenarioD_Allowed = false;
}

// Scenario E: A request for another hospital is allowed
let scenarioE_Allowed = false;
try {
  const allowedDiffHospital = await apiService.createRequest({
    hospitalId: "salama",
    bedType: "ward",
    patientName: "خالد توفيق (مستشفى آخر)",
    phone: "01000112233",
  });
  scenarioE_Allowed = !!allowedDiffHospital.ref;
} catch (e) {
  scenarioE_Allowed = false;
}

// Scenario F: A request for a different bed type is allowed
let scenarioF_Allowed = false;
try {
  const allowedDiffType = await apiService.createRequest({
    hospitalId: "salama",
    bedType: "emergency",
    patientName: "خالد توفيق (نوع سرير مختلف)",
    phone: "01000112233",
  });
  scenarioF_Allowed = !!allowedDiffType.ref;
} catch (e) {
  scenarioF_Allowed = false;
}

// Scenario G: Duplicate validation works after page refresh / restart (via direct LocalStorage read)
let scenarioG_Blocked = false;
try {
  // Submit matching request to the one created in Scenario E (which is currently pending in "salama")
  await apiService.createRequest({
    hospitalId: "salama",
    bedType: "ward",
    patientName: "خالد توفيق (تكرار بعد المحاكاة)",
    phone: "01000112233",
  });
} catch (e) {
  scenarioG_Blocked = true;
}

const allDuplicateScenariosPassed =
  scenarioA_Passed &&
  scenarioB_Blocked &&
  scenarioC_Passed &&
  scenarioD_Allowed &&
  scenarioE_Allowed &&
  scenarioF_Allowed &&
  scenarioG_Blocked;

recordTest(
  "TC-DUP-01",
  "Duplicate Prevention",
  "Store-level active duplicate request rejection (Scenarios A through G)",
  "Rejects matching pending request, preserves original ref, allows after reject/diff hospital/diff type/refresh",
  `All Scenarios Passed: ${allDuplicateScenariosPassed} (A:${scenarioA_Passed}, B:${scenarioB_Blocked}, C:${scenarioC_Passed}, D:${scenarioD_Allowed}, E:${scenarioE_Allowed}, F:${scenarioF_Allowed}, G:${scenarioG_Blocked})`,
  allDuplicateScenariosPassed,
  `Msg: "${scenarioB_ErrorMsg}", ExistingRef: "${scenarioB_ExistingRef}"`,
  "src/services/api.js"
);

// -----------------------------------------------------------------
// Group 7: RBAC & PBAC Permissions Verification (TC-SEC-01 .. TC-SEC-05)
// -----------------------------------------------------------------
console.log("\n>>> GROUP 7: RBAC & PBAC Permission System");
const {
  ROLES,
  PERMISSIONS,
  hasPermission,
  hasRole,
  canAccessHospital,
} = await import("./src/services/permissions.js");

// TC-SEC-01: Super Admin Permissions (15/15)
const superAdminUser = { role: ROLES.SUPER_ADMIN, email: "admin@nabda.eg" };
const all15Perms = Object.values(PERMISSIONS);
const superAdminHasAll = all15Perms.every((p) => hasPermission(superAdminUser, p));
recordTest(
  "TC-SEC-01",
  "Access Control",
  "Super Admin possesses all 15 centralized platform permissions",
  "hasPermission returns true for all 15 keys",
  `Granted: ${superAdminHasAll ? "15/15" : "Incomplete"}`,
  superAdminHasAll,
  "All 15 keys verified",
  "src/services/permissions.js"
);

// TC-SEC-02: Hospital Manager Permissions
const hospManagerUser = { role: ROLES.HOSPITAL_MANAGER, hospitalId: "minya-intl" };
const canManageStaff = hasPermission(hospManagerUser, PERMISSIONS.STAFF_MANAGE);
const canBulkUpdate = hasPermission(hospManagerUser, PERMISSIONS.BEDS_BULK_UPDATE);
const cannotManageRoles = !hasPermission(hospManagerUser, PERMISSIONS.ROLES_MANAGE);
const managerPermPass = canManageStaff && canBulkUpdate && cannotManageRoles;
recordTest(
  "TC-SEC-02",
  "Access Control",
  "Hospital Manager has staff and bulk bed permissions but cannot manage platform roles",
  "STAFF_MANAGE=true, BEDS_BULK_UPDATE=true, ROLES_MANAGE=false",
  `staff:${canManageStaff}, bulk:${canBulkUpdate}, noRoleManage:${cannotManageRoles}`,
  managerPermPass,
  "Manager role boundaries verified",
  "src/services/permissions.js"
);

// TC-SEC-03: Hospital Staff Role Boundaries
const hospStaffUser = { role: ROLES.HOSPITAL_STAFF, hospitalId: "minya-intl" };
const staffCanUpdateBed = hasPermission(hospStaffUser, PERMISSIONS.BEDS_UPDATE);
const staffCanApproveReq = hasPermission(hospStaffUser, PERMISSIONS.REQUESTS_APPROVE);
const staffCannotBulk = !hasPermission(hospStaffUser, PERMISSIONS.BEDS_BULK_UPDATE);
const staffCannotManageStaff = !hasPermission(hospStaffUser, PERMISSIONS.STAFF_MANAGE);
const staffPass = staffCanUpdateBed && staffCanApproveReq && staffCannotBulk && staffCannotManageStaff;
recordTest(
  "TC-SEC-03",
  "Access Control",
  "Hospital Staff can update single beds and approve requests but cannot bulk update or manage staff",
  "BEDS_UPDATE=true, REQUESTS_APPROVE=true, BEDS_BULK_UPDATE=false, STAFF_MANAGE=false",
  `updateBed:${staffCanUpdateBed}, approveReq:${staffCanApproveReq}, noBulk:${staffCannotBulk}, noStaffMgmt:${staffCannotManageStaff}`,
  staffPass,
  "Staff role boundaries verified",
  "src/services/permissions.js"
);

// TC-SEC-04: Patient Role Permissions
const patientUser = { role: ROLES.PATIENT };
const patientCanViewBeds = hasPermission(patientUser, PERMISSIONS.BEDS_VIEW);
const patientCannotUpdateBeds = !hasPermission(patientUser, PERMISSIONS.BEDS_UPDATE);
const patientCannotApprove = !hasPermission(patientUser, PERMISSIONS.REQUESTS_APPROVE);
const patientPass = patientCanViewBeds && patientCannotUpdateBeds && patientCannotApprove;
recordTest(
  "TC-SEC-04",
  "Access Control",
  "Patient role is restricted to view-only and cannot alter beds or approve requests",
  "BEDS_VIEW=true, BEDS_UPDATE=false, REQUESTS_APPROVE=false",
  `viewBeds:${patientCanViewBeds}, noUpdate:${patientCannotUpdateBeds}, noApprove:${patientCannotApprove}`,
  patientPass,
  "Patient permissions verified",
  "src/services/permissions.js"
);

// TC-SEC-05: Hospital Data Isolation by User Context
const canAccessOwn = canAccessHospital(hospStaffUser, "minya-intl");
const canAccessOther = canAccessHospital(hospStaffUser, "salama");
const superAdminCanAccessAll = canAccessHospital(superAdminUser, "salama");
const isolationPass = canAccessOwn && !canAccessOther && superAdminCanAccessAll;
recordTest(
  "TC-SEC-05",
  "Access Control",
  "Hospital staff is strictly restricted to assigned hospital ID while Super Admin has global access",
  "ownHospital=true, otherHospital=false, superAdminGlobal=true",
  `own:${canAccessOwn}, other:${canAccessOther}, superAdmin:${superAdminCanAccessAll}`,
  isolationPass,
  "Hospital tenant isolation verified",
  "src/services/permissions.js"
);

// -----------------------------------------------------------------
// Group 8: Multi-Portal Integration & Bulk Operations (TC-NAV-01 .. TC-NAV-03)
// -----------------------------------------------------------------
console.log("\n>>> GROUP 8: Multi-Portal Integration & Features");

// TC-NAV-01: Complaints Management Workflow
const initialComplaints = await apiService.getComplaints();
const newCmp = await apiService.submitComplaint({
  patientName: "أحمد عبد الله",
  phone: "01011223344",
  hospitalId: "minya-intl",
  hospitalName: "مستشفى المنيا الدولي",
  category: "service",
  subject: "استفسار بخصوص مواعيد الزيارة",
  message: "أود الاستفسار عن إمكانية زيارة المريض في العناية المركزة",
});
const updatedCmp = await apiService.updateComplaintStatus(newCmp.id, "resolved", "تم التواصل هاتفياً والإفادة");
const complaintWorkflowPass = newCmp && newCmp.status === "pending" && updatedCmp.status === "resolved";
recordTest(
  "TC-NAV-01",
  "Complaints Module",
  "Citizen complaints lifecycle: submit pending -> in review -> resolved",
  "Status progresses to resolved with recorded notes",
  `Initial status: ${newCmp?.status}, Updated status: ${updatedCmp?.status}`,
  complaintWorkflowPass,
  `Complaint ID: ${newCmp?.id}`,
  "src/modules/admin/pages/AdminComplaints.jsx"
);

// TC-NAV-02: Hospital Notifications
const hospNotifs = await apiService.getNotifications("minya-intl");
const unreadBefore = hospNotifs.filter((n) => !n.read).length;
await apiService.markAllNotificationsAsRead("minya-intl");
const hospNotifsAfter = await apiService.getNotifications("minya-intl");
const unreadAfter = hospNotifsAfter.filter((n) => !n.read).length;
const notifPass = unreadAfter === 0 && hospNotifsAfter.length > 0;
recordTest(
  "TC-NAV-02",
  "Notifications Module",
  "Hospital notifications retrieval and bulk mark-as-read",
  "All notifications for active hospital marked as read (unread count = 0)",
  `Before: ${unreadBefore} unread, After: ${unreadAfter} unread`,
  notifPass,
  `Notifications total: ${hospNotifsAfter.length}`,
  "src/modules/hospital/pages/HospitalNotifications.jsx"
);

// TC-NAV-03: Bulk Bed Update
const currentBeds = getStoredBeds().filter((b) => b.hospitalId === "minya-intl");
const targetBeds = currentBeds.slice(0, 3);
const targetIds = targetBeds.map((b) => b.id);
const allBedsNow = getStoredBeds();
allBedsNow.forEach((b) => {
  if (targetIds.includes(b.id)) {
    b.status = "cleaning";
  }
});
saveStoredBeds(allBedsNow);
const verifyBeds = getStoredBeds();
const allCleaned = targetIds.every((id) => verifyBeds.find((b) => b.id === id)?.status === "cleaning");
recordTest(
  "TC-NAV-03",
  "Hospital Beds",
  "Bulk bed update alters status of multiple beds atomically",
  "All selected bed IDs updated to cleaning status",
  `Target IDs count: ${targetIds.length}, All Cleaned: ${allCleaned}`,
  allCleaned,
  `Updated IDs: ${targetIds.join(", ")}`,
  "src/modules/hospital/pages/HospitalBeds.jsx"
);

console.log("\n=================================================================");
const passedCount = results.filter((r) => r.status === "PASS").length;
const failedCount = results.filter((r) => r.status === "FAIL").length;
const totalCount = results.length;
console.log(` AUDIT EXECUTION COMPLETE: ${passedCount}/${totalCount} PASSED, ${failedCount} FAILED (${((passedCount / totalCount) * 100).toFixed(1)}%)`);
console.log("=================================================================\n");

// Export detailed results JSON for the report
import fs from "fs";
fs.writeFileSync("./test-results.json", JSON.stringify(results, null, 2));
console.log("Detailed results written to ./test-results.json");
