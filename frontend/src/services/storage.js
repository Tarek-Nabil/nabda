// Nabda Unified Data Store & Reactive Event Bus (JavaScript Only)
import {
  INITIAL_HOSPITALS_EXTENDED,
  INITIAL_ACCOUNTS,
  INITIAL_APPLICATIONS,
  INITIAL_PLATFORM_SETTINGS,
  INITIAL_RECENT_ACTIVITY,
  INITIAL_COMPLAINTS,
  INITIAL_NOTIFICATIONS,
} from "../utils/mockData.js";
import { seedBeds, seedReviews } from "../utils/constants.js";
import { normalizeEgyptPhone } from "../utils/helpers.js";

export const STORAGE_KEYS = {
  HOSPITALS: "nabda_platform_hospitals_v2",
  BEDS: "nabda_platform_beds_v2",
  ACCOUNTS: "nabda_platform_accounts_v2",
  APPLICATIONS: "nabda_platform_applications_v2",
  REQUESTS: "nabda_platform_requests_v2",
  REVIEWS: "nabda_platform_reviews_v2",
  SETTINGS: "nabda_platform_settings_v2",
  ACTIVITY: "nabda_platform_activity_v2",
  COMPLAINTS: "nabda_platform_complaints_v2",
  NOTIFICATIONS: "nabda_platform_notifications_v2",
  ACTIVE_HOSPITAL_ID: "nabda_active_hospital_id",
  CURRENT_ROLE: "nabda_current_role",
};

export const SYNC_EVENT_NAME = "nabda_platform_sync";

/**
 * Dispatches an event to notify all components/tabs that data has changed.
 */
export function notifyDataChange(detail = {}) {
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT_NAME, { detail }));
    } catch {}
  }
}

/**
 * Subscribes a component to storage/sync events.
 */
export function subscribeDataChange(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = (e) => callback(e?.detail || {});
  window.addEventListener(SYNC_EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(SYNC_EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}

// Safe localStorage Helpers with Corrupted Data Fallbacks
function safeGet(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`Failed to parse ${key} from localStorage, resetting to fallback:`, err);
    return fallback;
  }
}

function safeSet(key, value) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Failed to save ${key} to localStorage:`, err);
  }
}

// 1. Hospitals
export function getStoredHospitals() {
  const data = safeGet(STORAGE_KEYS.HOSPITALS, null);
  if (!Array.isArray(data) || data.length === 0) {
    safeSet(STORAGE_KEYS.HOSPITALS, INITIAL_HOSPITALS_EXTENDED);
    return INITIAL_HOSPITALS_EXTENDED;
  }
  return data;
}

export function saveStoredHospitals(hospitals) {
  safeSet(STORAGE_KEYS.HOSPITALS, hospitals);
  notifyDataChange({ type: "HOSPITALS_UPDATED" });
}

// 2. Beds
export function getStoredBeds() {
  const data = safeGet(STORAGE_KEYS.BEDS, null);
  if (!Array.isArray(data) || data.length === 0) {
    const fresh = seedBeds();
    safeSet(STORAGE_KEYS.BEDS, fresh);
    return fresh;
  }
  // Backfill new equipment attributes if cached beds are from an older schema
  const needsMigration = data.some((b) => b && b.monitor === undefined);
  if (needsMigration) {
    const seededById = new Map(seedBeds().map((s) => [s.id, s]));
    const migrated = data.map((b) => {
      if (!b || b.monitor !== undefined) return b;
      const seed = seededById.get(b.id);
      return {
        ...b,
        monitor: seed ? seed.monitor : false,
        infusionPump: seed ? seed.infusionPump : false,
        suction: seed ? seed.suction : false,
        defibrillator: seed ? seed.defibrillator : false,
        dialysis: seed ? seed.dialysis : false,
        phototherapy: seed ? seed.phototherapy : false,
      };
    });
    safeSet(STORAGE_KEYS.BEDS, migrated);
    return migrated;
  }
  return data;
}

export function saveStoredBeds(beds) {
  safeSet(STORAGE_KEYS.BEDS, beds);
  notifyDataChange({ type: "BEDS_UPDATED" });
}

// 3. Requests
export function getStoredRequests() {
  let data = safeGet(STORAGE_KEYS.REQUESTS, null);

  // Handle migration from legacy key if present
  if (!Array.isArray(data)) {
    try {
      const oldRaw = localStorage.getItem("nabda-demo-v1");
      if (oldRaw) {
        const oldParsed = JSON.parse(oldRaw);
        if (Array.isArray(oldParsed.requests) && oldParsed.requests.length > 0) {
          data = oldParsed.requests;
          safeSet(STORAGE_KEYS.REQUESTS, data);
        }
      }
    } catch {}
    if (!Array.isArray(data)) {
      data = [];
      safeSet(STORAGE_KEYS.REQUESTS, data);
    }
  }
  return data;
}

export function saveStoredRequests(requests) {
  safeSet(STORAGE_KEYS.REQUESTS, requests);
  notifyDataChange({ type: "REQUESTS_UPDATED" });
}

/**
 * Checks if an active pending request already exists for the same patient phone, hospital, and bed type.
 * @returns {object|null} Matching request if found, otherwise null.
 */
export function findMatchingPendingRequest(hospitalId, phone, bedType) {
  const requests = getStoredRequests();
  const normalizedPhone = normalizeEgyptPhone(phone) || phone;
  return (
    requests.find((r) => {
      const existingNormPhone = normalizeEgyptPhone(r.phone) || r.phone;
      return (
        existingNormPhone === normalizedPhone &&
        r.hospitalId === hospitalId &&
        r.bedType === bedType &&
        r.status === "pending"
      );
    }) || null
  );
}

// 4. Accounts
export function getStoredAccounts() {
  const data = safeGet(STORAGE_KEYS.ACCOUNTS, null);
  if (!Array.isArray(data) || data.length === 0) {
    safeSet(STORAGE_KEYS.ACCOUNTS, INITIAL_ACCOUNTS);
    return INITIAL_ACCOUNTS;
  }
  return data;
}

export function saveStoredAccounts(accounts) {
  safeSet(STORAGE_KEYS.ACCOUNTS, accounts);
  notifyDataChange({ type: "ACCOUNTS_UPDATED" });
}

// 5. Applications
export function getStoredApplications() {
  const data = safeGet(STORAGE_KEYS.APPLICATIONS, null);
  if (!Array.isArray(data) || data.length === 0) {
    safeSet(STORAGE_KEYS.APPLICATIONS, INITIAL_APPLICATIONS);
    return INITIAL_APPLICATIONS;
  }
  return data;
}

export function saveStoredApplications(apps) {
  safeSet(STORAGE_KEYS.APPLICATIONS, apps);
  notifyDataChange({ type: "APPLICATIONS_UPDATED" });
}

// 6. Reviews
export function getStoredReviews() {
  const data = safeGet(STORAGE_KEYS.REVIEWS, null);
  if (!Array.isArray(data) || data.length === 0) {
    const fresh = seedReviews();
    safeSet(STORAGE_KEYS.REVIEWS, fresh);
    return fresh;
  }
  return data;
}

export function saveStoredReviews(reviews) {
  safeSet(STORAGE_KEYS.REVIEWS, reviews);
  notifyDataChange({ type: "REVIEWS_UPDATED" });
}

// 7. Settings
export function getStoredSettings() {
  const data = safeGet(STORAGE_KEYS.SETTINGS, null);
  if (!data || typeof data !== "object") {
    safeSet(STORAGE_KEYS.SETTINGS, INITIAL_PLATFORM_SETTINGS);
    return INITIAL_PLATFORM_SETTINGS;
  }
  return data;
}

export function saveStoredSettings(settings) {
  safeSet(STORAGE_KEYS.SETTINGS, settings);
  notifyDataChange({ type: "SETTINGS_UPDATED" });
}

// 8. Activity
export function getStoredActivity() {
  const data = safeGet(STORAGE_KEYS.ACTIVITY, null);
  if (!Array.isArray(data)) {
    safeSet(STORAGE_KEYS.ACTIVITY, INITIAL_RECENT_ACTIVITY);
    return INITIAL_RECENT_ACTIVITY;
  }
  return data;
}

export function logPlatformActivity(text, type = "info", meta = {}) {
  const activities = getStoredActivity();
  const newAct = {
    id: "act-" + Date.now(),
    text,
    time: "الآن",
    type,
    user: meta.user || "النظام / كادر المنظومة",
    timestamp: meta.timestamp || new Date().toISOString(),
    prevState: meta.prevState || null,
    newState: meta.newState || null,
    hospitalId: meta.hospitalId || null,
    operationType: meta.operationType || type,
  };
  const updated = [newAct, ...activities.slice(0, 29)];
  safeSet(STORAGE_KEYS.ACTIVITY, updated);
  notifyDataChange({ type: "ACTIVITY_LOGGED", activity: newAct });
  return updated;
}

// 9. Complaints
export function getStoredComplaints() {
  const data = safeGet(STORAGE_KEYS.COMPLAINTS, null);
  if (!Array.isArray(data) || data.length === 0) {
    safeSet(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS);
    return INITIAL_COMPLAINTS;
  }
  return data;
}

export function saveStoredComplaints(complaints) {
  safeSet(STORAGE_KEYS.COMPLAINTS, complaints);
  notifyDataChange({ type: "COMPLAINTS_UPDATED" });
}

// 10. Notifications
export function getStoredNotifications() {
  const data = safeGet(STORAGE_KEYS.NOTIFICATIONS, null);
  if (!Array.isArray(data) || data.length === 0) {
    safeSet(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
    return INITIAL_NOTIFICATIONS;
  }
  return data;
}

export function saveStoredNotifications(notifications) {
  safeSet(STORAGE_KEYS.NOTIFICATIONS, notifications);
  notifyDataChange({ type: "NOTIFICATIONS_UPDATED" });
}
