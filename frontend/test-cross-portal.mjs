// Nabda Comprehensive Cross-Portal Integration Verification Script (Pure JS ESM)
import { EventEmitter } from "events";

// 1. Setup Browser Environment Polyfills for Node.js
class LocalStorageMock {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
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

// 2. Import Unified Storage & API Services
const {
  STORAGE_KEYS,
  getStoredHospitals,
  saveStoredHospitals,
  getStoredBeds,
  saveStoredBeds,
  getStoredRequests,
  saveStoredRequests,
  subscribeDataChange,
} = await import("./src/services/storage.js");

const { apiService } = await import("./src/services/api.js");

console.log("=================================================");
console.log(" NABDA FRONTEND CROSS-PORTAL INTEGRATION VERIFICATION");
console.log("=================================================\n");

let passedCount = 0;
let totalCount = 0;

function assert(condition, message) {
  totalCount++;
  if (condition) {
    console.log(`  ✅ [PASS] ${message}`);
    passedCount++;
  } else {
    console.error(`  ❌ [FAIL] ${message}`);
    process.exitCode = 1;
  }
}

// ==========================================
// TEST A — ADMIN WORKFLOW
// ==========================================
console.log("--- TEST A: Super Admin Portal ---");

// Step A1: Admin Login
const loginRes = await apiService.login("admin@nabda.eg", "Admin@123");
assert(loginRes.user.role === "SUPERADMIN", "A1: Super Admin login succeeds and returns SUPERADMIN role");

// Step A2: Add a new hospital
const newHospitalData = {
  id: "hosp-test-bni-mazar",
  name: "مستشفى بني مزار المركزي الجديد",
  nameEn: "Beni Mazar Central Hospital",
  type: "حكومي",
  governorate: "المنيا",
  area: "بني مزار",
  address: "شارع الجمهورية، بني مزار",
  phone: "0863820000",
  email: "contact@benimazar.eg",
  status: "active",
  departments: ["الطوارئ", "العناية المركزة", "الحضانات"],
};

const hospitals = getStoredHospitals();
hospitals.unshift(newHospitalData);
saveStoredHospitals(hospitals);

assert(
  getStoredHospitals().some((h) => h.id === "hosp-test-bni-mazar"),
  "A2: New hospital added and saved in unified storage"
);

// Step A3 & A4: Verify active hospital appears in public search
const publicHospitals = await apiService.getHospitals();
const foundInPublic = publicHospitals.find((h) => h.id === "hosp-test-bni-mazar");
assert(foundInPublic && foundInPublic.status === "active", "A3 & A4: Active hospital appears in public website search");

// Step A5 & A6: Edit hospital information
const updatedHospitals = getStoredHospitals().map((h) =>
  h.id === "hosp-test-bni-mazar" ? { ...h, phone: "0863829999", description: "صرح طبي متطور محدث" } : h
);
saveStoredHospitals(updatedHospitals);

const editedHosp = await apiService.getHospitalDetails("hosp-test-bni-mazar");
assert(
  editedHosp.phone === "0863829999" && editedHosp.description === "صرح طبي متطور محدث",
  "A5 & A6: Edited hospital details reflect immediately across public endpoints"
);

// Step A7 & A8: Deactivate hospital and verify disappearance from public search
const deactivatedHospitals = getStoredHospitals().map((h) =>
  h.id === "hosp-test-bni-mazar" ? { ...h, status: "inactive" } : h
);
saveStoredHospitals(deactivatedHospitals);

const publicAfterDeactivate = await apiService.getHospitals();
const isFoundAfterDeact = publicAfterDeactivate.some((h) => h.id === "hosp-test-bni-mazar");
assert(!isFoundAfterDeact, "A7 & A8: Deactivated hospital disappears from public search results");

// Reactivate for subsequent tests
const reactivatedHospitals = getStoredHospitals().map((h) =>
  h.id === "hosp-test-bni-mazar" ? { ...h, status: "active" } : h
);
saveStoredHospitals(reactivatedHospitals);
console.log();

// ==========================================
// TEST B — HOSPITAL WORKFLOW
// ==========================================
console.log("--- TEST B: Hospital Portal ---");

// Step B1 & B2: Select test hospital and add an available ICU bed
const bedData = {
  number: "ICU-BM-01",
  type: "icu",
  oxygen: true,
  ventilator: true,
  status: "available",
  department: "قسم الرعاية المركزة",
  roomNumber: "غرفة 201",
};
await apiService.addBed("hosp-test-bni-mazar", bedData);

const bedsAfterAdd = getStoredBeds();
const addedBed = bedsAfterAdd.find((b) => b.id === "hosp-test-bni-mazar:ICU-BM-01");
assert(addedBed && addedBed.status === "available", "B1 & B2: Hospital adds available ICU bed successfully");

// Step B3 & B4: Verify that bed appears as available in public search
const searchResults1 = await apiService.searchBeds({ area: "بني مزار", type: "icu" });
const hospitalCard1 = searchResults1.find((r) => r.hospital.id === "hosp-test-bni-mazar");
assert(
  hospitalCard1 && hospitalCard1.available === 1 && hospitalCard1.status === "one",
  "B3 & B4: Public search reflects 1 available ICU bed in Beni Mazar"
);

// Step B5 & B6: Change bed status to occupied
await apiService.updateBedStatus("hosp-test-bni-mazar:ICU-BM-01", "occupied");
const bedsAfterOccupy = getStoredBeds();
const occupiedBed = bedsAfterOccupy.find((b) => b.id === "hosp-test-bni-mazar:ICU-BM-01");
assert(occupiedBed.status === "occupied", "B5: Bed status updated to 'occupied' by hospital");

const searchResults2 = await apiService.searchBeds({ area: "بني مزار", type: "icu" });
const hospitalCard2 = searchResults2.find((r) => r.hospital.id === "hosp-test-bni-mazar");
assert(
  hospitalCard2 && hospitalCard2.available === 0 && hospitalCard2.status === "full",
  "B6: Public search reflects that hospital is now full (0 available beds)"
);

// Return bed to available for booking test
await apiService.updateBedStatus("hosp-test-bni-mazar:ICU-BM-01", "available");
console.log();

// ==========================================
// TEST C — PATIENT WORKFLOW
// ==========================================
console.log("--- TEST C: Public Patient Website ---");

// Step C1, C2, C3, C4: Public search and hospital details
const searchResults3 = await apiService.searchBeds({ area: "بني مزار", type: "icu" });
assert(searchResults3.some((r) => r.hospital.id === "hosp-test-bni-mazar"), "C1 & C2 & C3: Patient finds hospital in search");

const hospDetails = await apiService.getHospitalDetails("hosp-test-bni-mazar");
assert(hospDetails.beds.some((b) => b.status === "available"), "C4: Hospital details show available bed");

// Step C5 & C6: Patient submits request
const bookingSubmission = {
  hospitalId: "hosp-test-bni-mazar",
  bedType: "icu",
  patientName: "أحمد مصطفى السيد",
  phone: "01012345678",
  notes: "حالة طارئة حرجة بحاجة لتنفس صناعي",
};

const createRes = await apiService.createRequest(bookingSubmission);
assert(
  createRes.ref && createRes.ref.startsWith("NBD-") && createRes.request.status === "pending",
  `C5 & C6: Request submitted successfully with reference ${createRes.ref} in 'pending' status`
);

// Step C7: Patient tracks request
const trackedRequest = await apiService.getRequestByRef(createRes.ref);
assert(
  trackedRequest && trackedRequest.patientName === "أحمد مصطفى السيد" && trackedRequest.hospital.id === "hosp-test-bni-mazar",
  "C7: Patient tracks request by reference number and sees accurate hospital details"
);
console.log();

// ==========================================
// TEST D — CROSS-PORTAL REQUEST WORKFLOW
// ==========================================
console.log("--- TEST D: Cross-Portal Synchronization ---");

// Step D1 & D2: Check hospital dashboard
const hospitalDashboard = await apiService.getDashboardData("hosp-test-bni-mazar");
const pendingInHospital = hospitalDashboard.requests.find((r) => r.ref === createRes.ref);
assert(
  pendingInHospital && pendingInHospital.status === "pending",
  "D1 & D2: Patient request appears immediately in hospital requests table"
);

// Step D3 & D4: Hospital approves request
const approveRes = await apiService.approveRequest(createRes.ref);
assert(
  approveRes.success && approveRes.request.status === "approved" && approveRes.allocatedBed.status === "reserved",
  "D3 & D4: Hospital approves request; candidate bed is reserved"
);

// Step D5: Patient tracking displays latest approved status
const trackedAfterApprove = await apiService.getRequestByRef(createRes.ref);
assert(
  trackedAfterApprove.status === "approved" && trackedAfterApprove.bedId === "hosp-test-bni-mazar:ICU-BM-01",
  "D5: Patient tracking live updates to 'approved' status with allocated bed ID"
);

// Step D6: Verify bed is now reserved and no longer available in public search
const searchAfterApprove = await apiService.searchBeds({ area: "بني مزار", type: "icu" });
const cardAfterApprove = searchAfterApprove.find((r) => r.hospital.id === "hosp-test-bni-mazar");
assert(
  cardAfterApprove && cardAfterApprove.available === 0 && cardAfterApprove.status === "full",
  "D6: Public search reflects 0 available beds after hospital confirmation"
);

// Step D7: Test Deactivated Hospital Rejection Rule
const deactList = getStoredHospitals().map((h) =>
  h.id === "hosp-test-bni-mazar" ? { ...h, status: "inactive" } : h
);
saveStoredHospitals(deactList);

let blockedError = false;
try {
  await apiService.createRequest({
    hospitalId: "hosp-test-bni-mazar",
    bedType: "icu",
    patientName: "مريض آخر",
    phone: "01099998888",
  });
} catch (e) {
  blockedError = true;
}
assert(blockedError, "D7: New request to deactivated hospital is strictly blocked with error");

// Historical request can still be tracked even if hospital is deactivated
const trackHistorical = await apiService.getRequestByRef(createRes.ref);
assert(
  trackHistorical && trackHistorical.status === "approved" && trackHistorical.hospital.name.includes("بني مزار"),
  "D8: Historical request remains accessible and trackable after hospital deactivation"
);

console.log("\n=================================================");
console.log(` SUMMARY: ${passedCount}/${totalCount} TESTS PASSED (${((passedCount / totalCount) * 100).toFixed(1)}%)`);
console.log("=================================================");
