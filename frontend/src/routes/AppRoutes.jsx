// Nabda Central Platform Routes (Multi-Role Architecture) - Pure React JavaScript
import React from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";

// Layouts
import { PublicLayout } from "../layouts/PublicLayout";
import { AdminLayout } from "../layouts/AdminLayout";
import { HospitalLayout } from "../layouts/HospitalLayout";

// Route Guards
import { ProtectedRoute } from "../components/auth/ProtectedRoute";
import { ROLES, PERMISSIONS } from "../services/permissions";

// Public Patient Pages
import { Home } from "../pages/Home";
import { Search } from "../pages/Search";
import { Results } from "../pages/Results";
import { HospitalDetails } from "../pages/HospitalDetails";
import { Booking } from "../pages/Booking";
import { RequestTracking } from "../pages/RequestTracking";
import { HowItWorks } from "../pages/HowItWorks";
import { About } from "../pages/About";
import { Emergency } from "../pages/Emergency";
import { MyRequests } from "../pages/MyRequests";

// Super Admin Portal Pages
import { AdminLogin } from "../modules/admin/pages/AdminLogin";
import { AdminDashboard } from "../modules/admin/pages/AdminDashboard";
import { AdminHospitals } from "../modules/admin/pages/AdminHospitals";
import { AdminHospitalNew } from "../modules/admin/pages/AdminHospitalNew";
import { AdminHospitalDetails } from "../modules/admin/pages/AdminHospitalDetails";
import { AdminAccounts } from "../modules/admin/pages/AdminAccounts";
import { AdminApplications } from "../modules/admin/pages/AdminApplications";
import { AdminSettings } from "../modules/admin/pages/AdminSettings";
import { AdminRoles } from "../modules/admin/pages/AdminRoles";
import { AdminActivity } from "../modules/admin/pages/AdminActivity";
import { AdminReports } from "../modules/admin/pages/AdminReports";
import { AdminComplaints } from "../modules/admin/pages/AdminComplaints";

// Hospital Management Portal Pages
import { HospitalLogin } from "../modules/hospital/pages/HospitalLogin";
import { HospitalDashboard } from "../modules/hospital/pages/HospitalDashboard";
import { HospitalBeds } from "../modules/hospital/pages/HospitalBeds";
import { HospitalRequests } from "../modules/hospital/pages/HospitalRequests";
import { HospitalProfile } from "../modules/hospital/pages/HospitalProfile";
import { HospitalSettings } from "../modules/hospital/pages/HospitalSettings";
import { HospitalStaff } from "../modules/hospital/pages/HospitalStaff";
import { HospitalActivity } from "../modules/hospital/pages/HospitalActivity";
import { HospitalNotifications } from "../modules/hospital/pages/HospitalNotifications";

function NotFound() {
  return (
    <div className="container py-5 text-center" dir="rtl">
      <div className="bl-card p-5 max-w-md mx-auto shadow-sm">
        <h1 className="display-1 fw-bold text-muted mb-2">404</h1>
        <h2 className="bl-h2">الصفحة غير موجودة</h2>
        <p className="bl-muted mb-4">الصفحة التي تبحث عنها ربما تم نقلها أو حذفها من المنظومة.</p>
        <div className="d-flex justify-content-center gap-2">
          <Link to="/" className="btn bl-btn-primary px-4">
            بوابة المرضى الرئيسية
          </Link>
          <Link to="/hospital/dashboard" className="btn btn-outline-secondary px-3">
            بوابة المستشفيات
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* ======================================================== */}
      {/* 1. PUBLIC PATIENT PORTAL ROUTES                          */}
      {/* ======================================================== */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/results" element={<Results />} />
        <Route path="/hospital/:id" element={<HospitalDetails />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/book/:id" element={<Booking />} />
        <Route path="/request/:ref" element={<RequestTracking />} />
        <Route path="/how" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/my-requests" element={<MyRequests />} />
      </Route>

      {/* ======================================================== */}
      {/* 2. SUPER ADMIN PORTAL ROUTES (SUPER_ADMIN Guarded)       */}
      {/* ======================================================== */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole={ROLES.SUPER_ADMIN} portal="admin">
            <AdminLayout title="لوحة المشرف العام — منظومة نبضة" />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="hospitals" element={<AdminHospitals />} />
        <Route path="hospitals/new" element={<AdminHospitalNew />} />
        <Route path="hospitals/:id" element={<AdminHospitalDetails />} />
        <Route path="applications" element={<AdminApplications />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="activity" element={<AdminActivity />} />
        <Route path="accounts" element={<AdminAccounts />} />
        <Route path="roles" element={<AdminRoles />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* ======================================================== */}
      {/* 3. HOSPITAL MANAGEMENT PORTAL ROUTES (Staff & Managers)  */}
      {/* ======================================================== */}
      <Route path="/hospital/login" element={<HospitalLogin />} />
      <Route path="/hospital" element={<Navigate to="/hospital/dashboard" replace />} />

      <Route
        path="/hospital"
        element={
          <ProtectedRoute
            allowedRoles={[ROLES.HOSPITAL_MANAGER, ROLES.HOSPITAL_STAFF, ROLES.SUPER_ADMIN]}
            portal="hospital"
          >
            <HospitalLayout title="لوحة إدارة الصرح الطبي — الأسرّة والطلبات" />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<HospitalDashboard />} />
        <Route path="beds" element={<HospitalBeds />} />
        <Route path="requests" element={<HospitalRequests />} />
        <Route
          path="staff"
          element={
            <ProtectedRoute requiredPermission={PERMISSIONS.STAFF_VIEW} portal="hospital">
              <HospitalStaff />
            </ProtectedRoute>
          }
        />
        <Route path="activity" element={<HospitalActivity />} />
        <Route path="notifications" element={<HospitalNotifications />} />
        <Route path="profile" element={<HospitalProfile />} />
        <Route path="settings" element={<HospitalSettings />} />
      </Route>

      {/* Legacy / Convenience Redirect */}
      <Route path="/dashboard" element={<Navigate to="/hospital/dashboard" replace />} />

      {/* Catch-all 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
