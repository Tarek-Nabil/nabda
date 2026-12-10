// Nabda Hospital & Search Controllers (JavaScript ES Modules)
import { getDb } from "../config/db.js";
import { AREAS } from "../data/seedData.js";

function calcStats(reviews) {
  if (!reviews || reviews.length === 0) {
    return { count: 0, avg: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } };
  }
  const count = reviews.length;
  const sum = reviews.reduce((acc, r) => acc + (r.rating || r.ratingOverall || 0), 0);
  const avg = Number((sum / count).toFixed(1));
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating || r.ratingOverall || 5)));
    distribution[star] = (distribution[star] || 0) + 1;
  }
  return { count, avg, distribution };
}

export const hospitalController = {
  async getAll(req, res) {
    const { memory } = getDb();
    res.json(memory.hospitals);
  },

  async getById(req, res) {
    const { memory } = getDb();
    const hospital = memory.hospitals.find((h) => h.id === req.params.id);
    if (!hospital) return res.status(404).json({ error: "المستشفى غير موجود" });

    const beds = memory.beds.filter((b) => b.hospitalId === hospital.id);
    const reviews = memory.reviews.filter((r) => r.hospitalId === hospital.id);
    const stats = calcStats(reviews);

    res.json({ ...hospital, beds, reviews, stats });
  },

  async searchBeds(req, res) {
    const { memory } = getDb();
    const { area, type, oxygen, ventilator, sort } = req.query;

    const hasOxygen = oxygen === "true" || oxygen === true;
    const hasVent = ventilator === "true" || ventilator === true;
    const bedType = type || "icu";

    const out = [];

    for (const h of memory.hospitals) {
      if (area && area !== "all" && h.area !== area) continue;

      const matching = memory.beds.filter(
        (b) =>
          b.hospitalId === h.id &&
          b.type === bedType &&
          (!hasOxygen || b.oxygen) &&
          (!hasVent || b.ventilator)
      );

      if (matching.length === 0) continue;

      const available = matching.filter((b) => b.status === "available").length;
      const typeBeds = memory.beds.filter((b) => b.hospitalId === h.id && b.type === bedType);
      const hReviews = memory.reviews.filter((r) => r.hospitalId === h.id);
      const stats = calcStats(hReviews);

      let status = "available";
      if (available === 0) status = "full";
      else if (h.stale) status = "pending";
      else if (available === 1) status = "one";

      out.push({
        hospital: h,
        available,
        status,
        hasOxygen: typeBeds.some((b) => b.oxygen),
        hasVentilator: typeBeds.some((b) => b.ventilator),
        rating: stats.count > 0 ? { avg: stats.avg, count: stats.count } : undefined,
      });
    }

    const fullLast = (r) => (r.status === "full" ? 1 : 0);
    out.sort((a, b) => {
      const diff = fullLast(a) - fullLast(b);
      if (diff) return diff;
      if (sort === "beds") return b.available - a.available;
      const areaA = area !== "all" && a.hospital.area === area ? 0 : AREAS.indexOf(a.hospital.area) + 1;
      const areaB = area !== "all" && b.hospital.area === area ? 0 : AREAS.indexOf(b.hospital.area) + 1;
      return areaA - areaB;
    });

    res.json(out);
  },
};
