// Nabda Utility Helpers (JavaScript Only)
import { BED_TYPES, UNKNOWN_BED_TYPE } from "./constants";

export const bedTypeLabel = (t) => {
  if (t === UNKNOWN_BED_TYPE.id || t === "all") return "غير محدد (تقييم المستشفى)";
  return BED_TYPES.find((b) => b.id === t)?.label ?? t;
};

export function normalizeEgyptPhone(input) {
  if (!input) return null;
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("20") && digits.length === 12) return "+" + digits;
  if (digits.startsWith("0") && digits.length === 11) return "+20" + digits.slice(1);
  if (digits.length === 10 && digits.startsWith("1")) return "+20" + digits;
  return null;
}

export function maskPhone(phone) {
  if (!phone) return "";
  const clean = phone.replace(/\s+/g, "");
  if (clean.length < 8) return clean;
  return clean.slice(0, 4) + "••••" + clean.slice(-3);
}

export function timeAgo(min) {
  if (!min || isNaN(min)) return "الآن";
  if (min < 60) return `منذ ${min} دقيقة`;
  return `منذ ${Math.round(min / 60)} ساعات`;
}

export function formatDate(isoString) {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleString("ar-EG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return isoString;
  }
}

export function calcReviewStats(reviews) {
  if (!reviews || reviews.length === 0) {
    return {
      count: 0,
      avg: 0,
      cleanlinessAvg: 0,
      equipmentAvg: 0,
      staffAvg: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    };
  }
  const count = reviews.length;
  const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
  const avg = Number((sum / count).toFixed(1));

  const cleanList = reviews.map((r) => r.cleanlinessRating).filter((x) => typeof x === "number");
  const cleanlinessAvg = cleanList.length
    ? Number((cleanList.reduce((a, b) => a + b, 0) / cleanList.length).toFixed(1))
    : avg;

  const eqList = reviews.map((r) => r.equipmentRating).filter((x) => typeof x === "number");
  const equipmentAvg = eqList.length
    ? Number((eqList.reduce((a, b) => a + b, 0) / eqList.length).toFixed(1))
    : avg;

  const staffList = reviews.map((r) => r.staffRating).filter((x) => typeof x === "number");
  const staffAvg = staffList.length
    ? Number((staffList.reduce((a, b) => a + b, 0) / staffList.length).toFixed(1))
    : avg;

  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating || 5)));
    distribution[star] = (distribution[star] || 0) + 1;
  }

  return { count, avg, cleanlinessAvg, equipmentAvg, staffAvg, distribution };
}
