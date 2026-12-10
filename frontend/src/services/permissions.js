// Nabda Centralized Permission System (RBAC & PBAC) - Pure JavaScript
// Implements Role-Based and Permission-Based Access Control

export const ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  HOSPITAL_MANAGER: "HOSPITAL_MANAGER",
  HOSPITAL_STAFF: "HOSPITAL_STAFF",
  PATIENT: "PATIENT",
};

export const PERMISSIONS = {
  HOSPITALS_VIEW: "hospitals.view",
  HOSPITALS_MANAGE: "hospitals.manage",
  BEDS_VIEW: "beds.view",
  BEDS_CREATE: "beds.create",
  BEDS_UPDATE: "beds.update",
  BEDS_BULK_UPDATE: "beds.bulk_update",
  REQUESTS_VIEW: "requests.view",
  REQUESTS_APPROVE: "requests.approve",
  REQUESTS_REJECT: "requests.reject",
  STAFF_VIEW: "staff.view",
  STAFF_MANAGE: "staff.manage",
  ACTIVITY_LOGS_VIEW: "activity_logs.view",
  REPORTS_VIEW: "reports.view",
  ROLES_MANAGE: "roles.manage",
  SETTINGS_MANAGE: "settings.manage",
};

export const PERMISSION_DESCRIPTIONS = {
  [PERMISSIONS.HOSPITALS_VIEW]: "استعراض بيانات المستشفيات وأقسامها الطبية",
  [PERMISSIONS.HOSPITALS_MANAGE]: "إضافة وتعديل وتفعيل أو تعطيل المستشفيات",
  [PERMISSIONS.BEDS_VIEW]: "استعراض مخزون الأسرّة ومستويات التوفر اللحظية",
  [PERMISSIONS.BEDS_CREATE]: "إضافة أسرّة جديدة وتحديد تجهيزاتها",
  [PERMISSIONS.BEDS_UPDATE]: "تحديث حالة السرير الفردي (شاغر، مشغول، قيد التنظيف)",
  [PERMISSIONS.BEDS_BULK_UPDATE]: "تحديث جماعي لحالات مجموعة أسرّة دفعة واحدة",
  [PERMISSIONS.REQUESTS_VIEW]: "استعراض طلبات حجز الأسرّة الواردة",
  [PERMISSIONS.REQUESTS_APPROVE]: "اعتماد وموافقة على طلب الحجز وتخصيص السرير",
  [PERMISSIONS.REQUESTS_REJECT]: "الاعتذار عن طلب الحجز مع توثيق السبب الطبي",
  [PERMISSIONS.STAFF_VIEW]: "استعراض قائمة كوادر وطواقم المستشفى",
  [PERMISSIONS.STAFF_MANAGE]: "إضافة وتعديل وتجميد حسابات الكوادر والصلاحيات",
  [PERMISSIONS.ACTIVITY_LOGS_VIEW]: "استعراض سجلات التدقيق والعمليات اللحظية",
  [PERMISSIONS.REPORTS_VIEW]: "استعراض التقارير الإحصائية ومؤشرات الإشغال والتحليلات",
  [PERMISSIONS.ROLES_MANAGE]: "إدارة مصفوفة الأدوار والصلاحيات المركزية",
  [PERMISSIONS.SETTINGS_MANAGE]: "تعديل إعدادات المنظومة والصرح الطبي والسياسات",
};

export const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  [ROLES.HOSPITAL_MANAGER]: [
    PERMISSIONS.HOSPITALS_VIEW,
    PERMISSIONS.BEDS_VIEW,
    PERMISSIONS.BEDS_CREATE,
    PERMISSIONS.BEDS_UPDATE,
    PERMISSIONS.BEDS_BULK_UPDATE,
    PERMISSIONS.REQUESTS_VIEW,
    PERMISSIONS.REQUESTS_APPROVE,
    PERMISSIONS.REQUESTS_REJECT,
    PERMISSIONS.STAFF_VIEW,
    PERMISSIONS.STAFF_MANAGE,
    PERMISSIONS.ACTIVITY_LOGS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.SETTINGS_MANAGE,
  ],
  [ROLES.HOSPITAL_STAFF]: [
    PERMISSIONS.BEDS_VIEW,
    PERMISSIONS.BEDS_UPDATE,
    PERMISSIONS.REQUESTS_VIEW,
    PERMISSIONS.REQUESTS_APPROVE,
    PERMISSIONS.REQUESTS_REJECT,
    PERMISSIONS.ACTIVITY_LOGS_VIEW,
  ],
  [ROLES.PATIENT]: [
    PERMISSIONS.HOSPITALS_VIEW,
    PERMISSIONS.BEDS_VIEW,
    PERMISSIONS.REQUESTS_VIEW,
  ],
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN]: "مشرف المنظومة العام",
  [ROLES.HOSPITAL_MANAGER]: "مدير المستشفى",
  [ROLES.HOSPITAL_STAFF]: "طاقم الاستقبال والطوارئ",
  [ROLES.PATIENT]: "مريض / مواطن",
};

export const ROLE_BADGE_CLASSES = {
  [ROLES.SUPER_ADMIN]: "bg-danger text-white",
  [ROLES.HOSPITAL_MANAGER]: "bg-primary text-white",
  [ROLES.HOSPITAL_STAFF]: "bg-mint text-primary-dark border",
  [ROLES.PATIENT]: "bg-secondary text-white",
};

/**
 * Normalizes string role to standard ROLES key.
 */
export function normalizeRole(role) {
  if (!role) return ROLES.PATIENT;
  const upper = String(role).toUpperCase().trim();
  if (upper === "SUPERADMIN" || upper === "SUPER_ADMIN" || upper === "ADMIN") {
    return ROLES.SUPER_ADMIN;
  }
  if (upper === "HOSPITAL_ADMIN" || upper === "HOSPITAL_MANAGER" || upper === "MANAGER") {
    return ROLES.HOSPITAL_MANAGER;
  }
  if (upper === "HOSPITAL_STAFF" || upper === "STAFF") {
    return ROLES.HOSPITAL_STAFF;
  }
  return ROLES.PATIENT;
}

/**
 * Checks if a user has a specific permission.
 */
export function hasPermission(user, permissionKey) {
  if (!permissionKey) return true;
  const role = normalizeRole(user?.role);
  const permissions = ROLE_PERMISSIONS[role] || [];
  return permissions.includes(permissionKey);
}

/**
 * Checks if a user has at least one of the allowed roles.
 */
export function hasRole(user, allowedRoles = []) {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  const userRole = normalizeRole(user?.role);
  const normAllowed = allowedRoles.map(normalizeRole);
  return normAllowed.includes(userRole);
}

/**
 * Checks if user is permitted to access a specific hospital's data.
 * Super Admin can access all. Hospital roles can only access their assigned hospital.
 */
export function canAccessHospital(user, hospitalId) {
  const role = normalizeRole(user?.role);
  if (role === ROLES.SUPER_ADMIN) return true;
  if (role === ROLES.HOSPITAL_MANAGER || role === ROLES.HOSPITAL_STAFF) {
    return user?.hospitalId === hospitalId;
  }
  return false;
}
