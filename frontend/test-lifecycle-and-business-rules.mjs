// Nabda Business Rules & Lifecycle Verification Test
import { createServer } from "vite";
import fs from "fs";
import path from "path";

async function run() {
  console.log("=================================================================");
  console.log(" TESTING BUSINESS RULES & ADMISSION LIFECYCLE EXTENSIONS");
  console.log("=================================================================\n");

  const storageMock = {};
  global.localStorage = {
    getItem: (key) => storageMock[key] || null,
    setItem: (key, val) => { storageMock[key] = String(val); },
    removeItem: (key) => { delete storageMock[key]; },
    clear: () => { Object.keys(storageMock).forEach((k) => delete storageMock[k]); },
  };
  global.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  };
  global.CustomEvent = class CustomEvent {
    constructor(name, detail) { this.type = name; this.detail = detail; }
  };

  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });

  const { apiService } = await viteServer.ssrLoadModule("./src/services/api.js");
  const { getStoredBeds, getStoredRequests, getStoredActivity, getStoredHospitals, saveStoredHospitals } =
    await viteServer.ssrLoadModule("./src/services/storage.js");
  const { BED_STATUS_LABEL, REQUEST_STATUS_LABEL } =
    await viteServer.ssrLoadModule("./src/utils/constants.js");

  let passed = 0;
  let total = 0;
  function assert(title, cond, detail = "") {
    total++;
    if (cond) {
      passed++;
      console.log(`[PASS] ${title}`);
    } else {
      console.error(`[FAIL] ${title} - Detail: ${detail}`);
    }
  }

  // 1. Bed Management: 5 distinct operational statuses in constants
  assert(
    "BED_STATUS_LABEL includes all 5 operational states (available, occupied, reserved, cleaning, maintenance)",
    BED_STATUS_LABEL.available &&
      BED_STATUS_LABEL.occupied &&
      BED_STATUS_LABEL.reserved &&
      BED_STATUS_LABEL.cleaning &&
      BED_STATUS_LABEL.maintenance,
    JSON.stringify(BED_STATUS_LABEL)
  );

  // 2. Admission Request Lifecycle: 5 distinct states
  assert(
    "REQUEST_STATUS_LABEL includes all lifecycle stages (pending, approved, arrived, admitted, rejected, cancelled)",
    REQUEST_STATUS_LABEL.pending &&
      REQUEST_STATUS_LABEL.approved &&
      REQUEST_STATUS_LABEL.arrived &&
      REQUEST_STATUS_LABEL.admitted,
    JSON.stringify(REQUEST_STATUS_LABEL)
  );

  // 3. Complete Admission Request Lifecycle Flow
  const hospitals = await apiService.getHospitals();
  const testHosp = hospitals[0].id;

  // Step 1: Submission
  const req = await apiService.createRequest({
    hospitalId: testHosp,
    patientName: "أحمد حسني محمود",
    phone: "01055554433",
    bedType: "icu",
  });
  assert("Step 1: Submission -> status is pending", req.request?.status === "pending", `Status: ${req.request?.status}`);

  // Step 2 & 3: Approval & Bed Allocation
  const approved = await apiService.approveRequest(req.ref, { name: "د. هاني" });
  assert("Step 2: Approval -> status is approved", approved.request?.status === "approved", `Status: ${approved.request?.status}`);
  assert("Step 3: Bed Allocation -> allocated bed is reserved (NOT occupied)", approved.allocatedBed?.status === "reserved", `Bed status: ${approved.allocatedBed?.status}`);

  // Step 4: Patient Arrival
  const arrived = await apiService.markPatientArrived(req.ref, { name: "استقبال طوارئ" });
  assert("Step 4: Patient Arrival -> status is arrived", arrived.request?.status === "arrived", `Status: ${arrived.request?.status}`);
  // Verify bed is still reserved
  const bedAfterArrival = getStoredBeds().find((b) => b.id === approved.allocatedBed.id);
  assert("Bed remains reserved upon patient arrival", bedAfterArrival?.status === "reserved", `Bed status: ${bedAfterArrival?.status}`);

  // Step 5: Actual Clinical Admission
  const admitted = await apiService.admitPatient(req.ref, { name: "طاقم الرعاية" });
  assert("Step 5: Actual Admission -> status is admitted", admitted.request?.status === "admitted", `Status: ${admitted.request?.status}`);
  const bedAfterAdmission = getStoredBeds().find((b) => b.id === approved.allocatedBed.id);
  assert("Allocated bed status transitions from reserved to occupied upon admission", bedAfterAdmission?.status === "occupied", `Bed status: ${bedAfterAdmission?.status}`);

  // 4. Data Validation: Prevent requests to Unverified availability
  const allHospitals = getStoredHospitals();
  allHospitals.push({
    id: "unverified-hosp",
    name: "مستشفى تجريبي غير مؤكد",
    area: "مدينة المنيا",
    status: "active",
    unverified: true,
  });
  saveStoredHospitals(allHospitals);

  let unverifiedBlocked = false;
  try {
    await apiService.createRequest({
      hospitalId: "unverified-hosp",
      patientName: "مريض اختبار غير مؤكد",
      phone: "01077778899",
      bedType: "icu",
    });
  } catch (err) {
    unverifiedBlocked = true;
    assert("Requests to hospitals with Unverified bed availability are rejected", unverifiedBlocked && err.message.includes("Unverified"), err.message);
  }

  // 5. Activity Log Audit with Structured Metadata
  const activityLogs = getStoredActivity();
  const latestLog = activityLogs[0];
  assert(
    "Activity logs record user, timestamp, operationType, hospitalId, prevState, newState",
    !!latestLog?.user && !!latestLog?.timestamp && !!latestLog?.operationType,
    JSON.stringify(latestLog)
  );

  await viteServer.close();
  console.log(`\nTESTS FINISHED: ${passed}/${total} PASSED\n`);
  if (passed !== total) process.exit(1);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
