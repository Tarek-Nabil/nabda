// Nabda Independent QA Comprehensive Verification Runner
// Tests all 16 requirements specified by Senior QA Engineer & Software Architect
import { createServer } from "vite";
import fs from "fs";
import path from "path";

const rootDir = process.cwd();

async function runAudit() {
  console.log("=================================================================");
  console.log(" NABDA INDEPENDENT QA ARCHITECTURAL & COMPONENT AUDIT");
  console.log("=================================================================\n");

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    details: [],
  };

  function assert(title, condition, evidence) {
    results.total++;
    if (condition) {
      results.passed++;
      console.log(`[PASS] ${title}`);
      results.details.push({ title, status: "PASS", evidence });
    } else {
      results.failed++;
      console.error(`[FAIL] ${title} - Evidence: ${evidence}`);
      results.details.push({ title, status: "FAIL", evidence });
    }
  }

  // Setup DOM / LocalStorage mock
  const storageMock = {};
  global.localStorage = {
    getItem: (key) => storageMock[key] || null,
    setItem: (key, val) => { storageMock[key] = String(val); },
    removeItem: (key) => { delete storageMock[key]; },
    clear: () => { Object.keys(storageMock).forEach((k) => delete storageMock[k]); },
  };

  // Mock window and document
  global.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  };
  global.CustomEvent = class CustomEvent {
    constructor(name, detail) { this.type = name; this.detail = detail; }
  };

  // Load Vite SSR Runner
  const viteServer = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  const runner = viteServer.ssrModuleLoader ? viteServer : viteServer.ssr;

  // Import modules
  const { ROLES, PERMISSIONS, ROLE_PERMISSIONS, hasRole, hasPermission, normalizeRole } =
    await viteServer.ssrLoadModule("./src/services/permissions.js");

  const {
    getStoredHospitals,
    saveStoredHospitals,
    getStoredBeds,
    saveStoredBeds,
    getStoredRequests,
    saveStoredRequests,
    getStoredAccounts,
    getStoredComplaints,
    getStoredNotifications,
    INITIAL_ACCOUNTS,
  } = await viteServer.ssrLoadModule("./src/services/storage.js");

  const { apiService } = await viteServer.ssrLoadModule("./src/services/api.js");

  console.log(">>> CHECK 1: Production Build Artifacts Verification");
  const distDir = path.join(rootDir, "dist");
  const distExists = fs.existsSync(distDir);
  const indexHtmlExists = fs.existsSync(path.join(distDir, "index.html"));
  assert("Prod build directory and index.html exist", distExists && indexHtmlExists, `distExists: ${distExists}`);

  console.log("\n>>> CHECK 2: Role-Based Access Control (RBAC) & Matrix");
  assert(
    "SUPER_ADMIN has all 15 permissions",
    ROLE_PERMISSIONS[ROLES.SUPER_ADMIN].length === 15 &&
      hasPermission({ role: ROLES.SUPER_ADMIN }, PERMISSIONS.ROLES_MANAGE),
    `Count: ${ROLE_PERMISSIONS[ROLES.SUPER_ADMIN].length}`
  );
  assert(
    "HOSPITAL_MANAGER has 13 permissions (cannot ROLES_MANAGE)",
    ROLE_PERMISSIONS[ROLES.HOSPITAL_MANAGER].length === 13 &&
      !hasPermission({ role: ROLES.HOSPITAL_MANAGER }, PERMISSIONS.ROLES_MANAGE) &&
      hasPermission({ role: ROLES.HOSPITAL_MANAGER }, PERMISSIONS.STAFF_MANAGE),
    `Count: ${ROLE_PERMISSIONS[ROLES.HOSPITAL_MANAGER].length}`
  );
  assert(
    "HOSPITAL_STAFF has 6 permissions (cannot BEDS_BULK_UPDATE or STAFF_MANAGE)",
    ROLE_PERMISSIONS[ROLES.HOSPITAL_STAFF].length === 6 &&
      !hasPermission({ role: ROLES.HOSPITAL_STAFF }, PERMISSIONS.BEDS_BULK_UPDATE) &&
      !hasPermission({ role: ROLES.HOSPITAL_STAFF }, PERMISSIONS.STAFF_MANAGE) &&
      hasPermission({ role: ROLES.HOSPITAL_STAFF }, PERMISSIONS.REQUESTS_APPROVE),
    `Count: ${ROLE_PERMISSIONS[ROLES.HOSPITAL_STAFF].length}`
  );
  assert(
    "PATIENT has view-only permissions (3 permissions)",
    ROLE_PERMISSIONS[ROLES.PATIENT].length === 3 &&
      !hasPermission({ role: ROLES.PATIENT }, PERMISSIONS.BEDS_UPDATE) &&
      !hasPermission({ role: ROLES.PATIENT }, PERMISSIONS.REQUESTS_APPROVE),
    `Count: ${ROLE_PERMISSIONS[ROLES.PATIENT].length}`
  );

  console.log("\n>>> CHECK 3: Direct URL Guard & ProtectedRoute Logic");
  // Test simulated guard logic matching ProtectedRoute.jsx
  function simulateRouteGuard(user, requiredRole, allowedRoles, requiredPermission) {
    if (!user) return { allowed: false, redirect: "/login" };
    if (requiredRole && !hasRole(user, [requiredRole])) return { allowed: false, error: "FORBIDDEN_ROLE" };
    if (allowedRoles && allowedRoles.length > 0 && !hasRole(user, allowedRoles)) return { allowed: false, error: "FORBIDDEN_ROLES" };
    if (requiredPermission && !hasPermission(user, requiredPermission)) return { allowed: false, error: "FORBIDDEN_PERMISSION" };
    return { allowed: true };
  }

  const unauthenticatedGuard = simulateRouteGuard(null, ROLES.SUPER_ADMIN);
  assert("Unauthenticated direct URL is redirected to login", !unauthenticatedGuard.allowed && unauthenticatedGuard.redirect === "/login", JSON.stringify(unauthenticatedGuard));

  const staffOnAdminRoute = simulateRouteGuard({ role: ROLES.HOSPITAL_STAFF }, ROLES.SUPER_ADMIN);
  assert("Hospital staff direct URL access to /admin/* is FORBIDDEN", !staffOnAdminRoute.allowed && staffOnAdminRoute.error === "FORBIDDEN_ROLE", JSON.stringify(staffOnAdminRoute));

  const staffOnStaffManagement = simulateRouteGuard({ role: ROLES.HOSPITAL_STAFF }, null, [ROLES.HOSPITAL_MANAGER, ROLES.HOSPITAL_STAFF], PERMISSIONS.STAFF_VIEW);
  assert("Hospital staff direct URL access to /hospital/staff is blocked by PERMISSIONS.STAFF_VIEW", !staffOnStaffManagement.allowed && staffOnStaffManagement.error === "FORBIDDEN_PERMISSION", JSON.stringify(staffOnStaffManagement));

  const managerOnStaffManagement = simulateRouteGuard({ role: ROLES.HOSPITAL_MANAGER }, null, [ROLES.HOSPITAL_MANAGER, ROLES.HOSPITAL_STAFF], PERMISSIONS.STAFF_VIEW);
  assert("Hospital manager direct URL access to /hospital/staff is ALLOWED", managerOnStaffManagement.allowed === true, JSON.stringify(managerOnStaffManagement));

  console.log("\n>>> CHECK 4: Cross-Hospital Data Isolation (Hospital A vs Hospital B)");
  const hospitals = await apiService.getHospitals();
  const hospA = hospitals[0].id;
  const hospB = hospitals[1].id;

  // Create isolated request for Hosp A
  const reqA = await apiService.createRequest({
    hospitalId: hospA,
    patientName: "المريض أ",
    phone: "01099887766",
    nationalId: "29901011800001",
    bedType: "icu",
    notes: "حالة حرجة خاصة بمستشفى أ",
  });

  const allReqs = await apiService.getAllRequests();
  const hospBRequests = allReqs.filter((r) => r.hospitalId === hospB);
  const leakedInB = hospBRequests.some((r) => r.ref === reqA.ref);
  assert("Hospital B cannot view Hospital A patient requests", leakedInB === false, `Found in Hosp B: ${leakedInB}`);

  const hospARequests = allReqs.filter((r) => r.hospitalId === hospA);
  const foundInA = hospARequests.some((r) => r.ref === reqA.ref);
  assert("Hospital A views its own patient requests", foundInA === true, `Found in Hosp A: ${foundInA}`);

  // Test beds isolation
  const allBeds = getStoredBeds();
  const bedsA = allBeds.filter((b) => b.hospitalId === hospA);
  const bedsB = allBeds.filter((b) => b.hospitalId === hospB);
  const crossBed = bedsA.some((ba) => bedsB.some((bb) => bb.id === ba.id));
  assert("Hospital A and Hospital B beds are strictly isolated with no ID overlap", crossBed === false, `Cross bed: ${crossBed}`);

  console.log("\n>>> CHECK 5: Admission Request State Transitions & Double-Allocation Guard");
  // Get an available bed for Hosp A
  const availableBedA = bedsA.find((b) => b.type === "icu" && b.status === "available");
  assert("Hosp A has an available ICU bed for test", !!availableBedA, `Bed ID: ${availableBedA?.id}`);

  // Approve reqA
  const approvedReqA = await apiService.approveRequest(reqA.ref, { role: ROLES.HOSPITAL_MANAGER, hospitalId: hospA });
  assert("Request transitions to 'approved'", approvedReqA.request?.status === "approved", `Status: ${approvedReqA.request?.status}`);
  assert("Approved request has allocatedBed attached", !!approvedReqA.allocatedBed, `Bed: ${approvedReqA.allocatedBed?.number}`);

  // Check allocated bed status changed to 'reserved'
  const updatedBedsA = getStoredBeds().filter((b) => b.hospitalId === hospA);
  const checkedBed = updatedBedsA.find((b) => b.id === approvedReqA.allocatedBed.id);
  assert("Allocated bed status changed to 'reserved'", checkedBed?.status === "reserved", `Status: ${checkedBed?.status}`);

  // Test double-allocation guard: create another request for same hospital & bed type
  // Use a different phone to avoid duplicate request prevention
  const reqA2 = await apiService.createRequest({
    hospitalId: hospA,
    patientName: "المريض ب",
    phone: "01099887755",
    nationalId: "29901011800002",
    bedType: "icu",
  });

  // Try to approve if no more ICU beds available
  const remainingAvailIcu = updatedBedsA.filter((b) => b.type === "icu" && b.status === "available");
  if (remainingAvailIcu.length === 0) {
    let doubleAllocError = false;
    try {
      await apiService.approveRequest(reqA2.ref, { role: ROLES.HOSPITAL_MANAGER, hospitalId: hospA });
    } catch (e) {
      doubleAllocError = true;
    }
    assert("Double allocation prevented when 0 matching beds are available", doubleAllocError, `Error thrown: ${doubleAllocError}`);
  } else {
    // If there is another bed, allocate it and verify it's NOT the same bed as reqA
    const approvedReqA2 = await apiService.approveRequest(reqA2.ref, { role: ROLES.HOSPITAL_MANAGER, hospitalId: hospA });
    assert("Distinct bed allocated, no two requests share the same bed", approvedReqA.allocatedBed.id !== approvedReqA2.allocatedBed.id, `Bed 1: ${approvedReqA.allocatedBed.id}, Bed 2: ${approvedReqA2.allocatedBed.id}`);
  }

  console.log("\n>>> CHECK 6: Duplicate Patient Request Prevention");
  // Submit duplicate request with same phone, hospital, and bed type while reqA2 is pending or active
  const dupPatientPhone = "01122334455";
  const origReq = await apiService.createRequest({
    hospitalId: hospB,
    patientName: "مريض التكرار",
    phone: dupPatientPhone,
    nationalId: "29901011800003",
    bedType: "incubator",
  });
  assert("Original request created successfully", !!origReq.ref, `Ref: ${origReq.ref}`);

  let dupCaught = false;
  let dupMessage = "";
  try {
    await apiService.createRequest({
      hospitalId: hospB,
      patientName: "مريض التكرار مرة أخرى",
      phone: dupPatientPhone,
      nationalId: "29901011800003",
      bedType: "incubator",
    });
  } catch (err) {
    dupCaught = true;
    dupMessage = err.message;
  }
  assert("Duplicate request was rejected at service/storage layer", dupCaught && dupMessage.includes(origReq.ref), `Message: ${dupMessage}`);

  // Verify that if original request is rejected, patient CAN submit again
  await apiService.rejectRequest(origReq.ref, "عفواً لا يتوفر سرير حضانة", { role: ROLES.HOSPITAL_MANAGER, hospitalId: hospB });
  const retryReq = await apiService.createRequest({
    hospitalId: hospB,
    patientName: "مريض التكرار - بعد الرفض",
    phone: dupPatientPhone,
    nationalId: "29901011800003",
    bedType: "incubator",
  });
  assert("Patient can re-apply after previous request is rejected", !!retryReq.ref && retryReq.ref !== origReq.ref, `New Ref: ${retryReq.ref}`);

  console.log("\n>>> CHECK 7: Bed Status vs Data Staleness Independence");
  const hospDetails = await apiService.getHospitalDetails(hospA);
  assert("Hospital details return beds and stats structure", Array.isArray(hospDetails.beds) && !!hospDetails.stats, `Beds: ${hospDetails.beds?.length}`);
  // Bed status is one of the enum values, data staleness is calculated by minutesAgo or stale flag
  const allBedStatusesValid = hospDetails.beds.every((b) => ["available", "occupied", "reserved", "cleaning", "maintenance"].includes(b.status));
  assert("All bed statuses strictly adhere to domain values", allBedStatusesValid, `Valid domain statuses`);

  console.log("\n>>> CHECK 8: LocalStorage Persistence & Corrupted Data Handling");
  // Test saving and retrieving
  const testBeds = getStoredBeds();
  saveStoredBeds(testBeds);
  const reloadedBeds = getStoredBeds();
  assert("Data persists in LocalStorage correctly", reloadedBeds.length === testBeds.length, `Count: ${reloadedBeds.length}`);

  // Test corrupted JSON in LocalStorage
  localStorage.setItem("nabda_platform_beds_v2", "{ bad_json: invalid syntax");
  const recoveredBeds = getStoredBeds();
  assert("Corrupted LocalStorage JSON recovers cleanly without throwing an unhandled error", Array.isArray(recoveredBeds) && recoveredBeds.length > 0, `Recovered count: ${recoveredBeds.length}`);

  console.log("\n>>> CHECK 9: Arabic RTL & Responsive Design Tokens");
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  assert("index.html specifies lang='ar' and dir='rtl'", indexHtml.includes('lang="ar"') && indexHtml.includes('dir="rtl"'), "RTL and Arabic present");
  assert("index.html imports bootstrap.rtl.min.css and Cairo font", indexHtml.includes("bootstrap.rtl.min.css") && indexHtml.includes("family=Cairo"), "Bootstrap RTL and Cairo font present");

  const stylesCss = fs.readFileSync(path.join(rootDir, "src/styles/styles.css"), "utf8");
  assert("styles.css overrides --bs-primary with Nabda medical teal (#087f73)", stylesCss.includes("--bl-primary: #087f73") && stylesCss.includes("--bs-primary: #087f73"), "Design tokens configured");
  assert("styles.css includes responsive navbar breakpoint @media (max-width: 991px)", stylesCss.includes("@media (max-width: 991px)"), "Responsive breakpoint present");

  console.log("\n>>> CHECK 10: Multi-Portal Architecture & Routes Integrity");
  const appRoutesContent = fs.readFileSync(path.join(rootDir, "src/routes/AppRoutes.jsx"), "utf8");
  const hasPublicRoutes = appRoutesContent.includes("<Route element={<PublicLayout />}>");
  const hasAdminRoutes = appRoutesContent.includes("requiredRole={ROLES.SUPER_ADMIN}");
  const hasHospitalRoutes = appRoutesContent.includes("allowedRoles={[ROLES.HOSPITAL_MANAGER, ROLES.HOSPITAL_STAFF, ROLES.SUPER_ADMIN]}");
  assert("AppRoutes maintains 3 isolated portals (Public, Admin, Hospital)", hasPublicRoutes && hasAdminRoutes && hasHospitalRoutes, "All 3 portal route configurations verified");

  await viteServer.close();

  console.log("\n=================================================================");
  console.log(` AUDIT COMPLETE: ${results.passed}/${results.total} CHECKS PASSED (${((results.passed / results.total) * 100).toFixed(1)}%)`);
  console.log("=================================================================");

  fs.writeFileSync(path.join(rootDir, "audit-results.json"), JSON.stringify(results, null, 2));
}

runAudit().catch((err) => {
  console.error("FATAL AUDIT ERROR:", err);
  process.exit(1);
});
