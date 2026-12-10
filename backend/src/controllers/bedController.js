// Nabda Bed & Dashboard Controllers (JavaScript ES Modules)
import { getDb } from "../config/db.js";
import { emitToHospital, broadcastGlobal } from "../sockets/socketManager.js";

export const bedController = {
  async addBed(req, res) {
    const { memory } = getDb();
    const { hospitalId } = req.params;
    const { number, type, oxygen, ventilator, status } = req.body;

    if (!number || !type) {
      return res.status(400).json({ error: "رقم ونوع السرير مطلوبان" });
    }

    const newBed = {
      id: `${hospitalId}:${number}`,
      hospitalId,
      number,
      type,
      oxygen: !!oxygen,
      ventilator: !!ventilator,
      status: status || "available",
      updatedAt: new Date().toISOString(),
    };

    memory.beds.push(newBed);
    emitToHospital(hospitalId, "bed:updated", newBed);
    broadcastGlobal("bed:availability_changed", { hospitalId, bedType: type });

    res.status(201).json(newBed);
  },

  async updateStatus(req, res) {
    const { memory } = getDb();
    const { id } = req.params;
    const { status } = req.body;

    const bed = memory.beds.find((b) => b.id === id);
    if (!bed) return res.status(404).json({ error: "السرير غير موجود" });

    bed.status = status;
    bed.updatedAt = new Date().toISOString();

    emitToHospital(bed.hospitalId, "bed:updated", bed);
    broadcastGlobal("bed:availability_changed", { hospitalId: bed.hospitalId, bedType: bed.type });

    res.json(bed);
  },
};

export const dashboardController = {
  async getDashboard(req, res) {
    const { memory } = getDb();
    const { hospitalId } = req.params;

    const hospital = memory.hospitals.find((h) => h.id === hospitalId) || memory.hospitals[0];
    const beds = memory.beds.filter((b) => b.hospitalId === hospital.id);
    const requests = memory.requests.filter((r) => r.hospitalId === hospital.id);
    const reviews = memory.reviews.filter((r) => r.hospitalId === hospital.id);

    const kpis = {
      totalBeds: beds.length,
      availableBeds: beds.filter((b) => b.status === "available").length,
      occupiedBeds: beds.filter((b) => b.status === "occupied").length,
      reservedBeds: beds.filter((b) => b.status === "reserved").length,
      cleaningBeds: beds.filter((b) => b.status === "cleaning").length,
      pendingRequests: requests.filter((r) => r.status === "pending").length,
      avgRating:
        reviews.length > 0
          ? Number((reviews.reduce((a, b) => a + (b.rating || 5), 0) / reviews.length).toFixed(1))
          : 4.5,
    };

    res.json({ hospital, beds, requests, reviews, kpis });
  },
};
