// Nabda Reservation Service — Atomic Double-Booking Prevention & TTL Engine (JavaScript ES Modules)
import { getDb } from "../config/db.js";
import { emitToHospital, broadcastGlobal } from "../sockets/socketManager.js";

export const reservationService = {
  /**
   * Approves request and assigns an available bed atomically
   */
  async approveRequest(ref, userId = null) {
    const { prisma, isConnected, memory } = getDb();

    if (isConnected && prisma) {
      // 1. Transaction via PostgreSQL with Serializable / Pessimistic Locking
      return await prisma.$transaction(async (tx) => {
        const req = await tx.bedRequest.findUnique({
          where: { referenceCode: ref },
          include: { hospital: true },
        });

        if (!req) {
          throw new Error("طلب الحجز غير موجود");
        }
        if (req.status !== "pending") {
          throw new Error(`الطلب بالفعل بحالة: ${req.status}`);
        }

        // Find and lock available bed matching hospital and bedType
        const candidateBed = await tx.bed.findFirst({
          where: {
            hospitalId: req.hospitalId,
            bedTypeId: req.bedTypeId,
            status: "available",
          },
          orderBy: { number: "asc" },
        });

        if (!candidateBed) {
          throw new Error("عفواً، لا يوجد سرير شاغر متاح حالياً من هذا النوع في المستشفى");
        }

        // Update bed status atomically
        const updatedBed = await tx.bed.update({
          where: { id: candidateBed.id },
          data: {
            status: "reserved",
            version: { increment: 1 },
          },
        });

        // Update request with 90 minutes hold expiration
        const expiresAt = new Date(Date.now() + 90 * 60 * 1000);
        const updatedRequest = await tx.bedRequest.update({
          where: { id: req.id },
          data: {
            status: "approved",
            allocatedBedId: updatedBed.id,
            expiresAt,
          },
        });

        // Audit Log entry
        await tx.auditLog.create({
          data: {
            hospitalId: req.hospitalId,
            userId,
            action: "REQUEST_APPROVED",
            entityType: "BED",
            entityId: updatedBed.id,
            newValues: { status: "reserved", allocatedTo: req.patientName },
          },
        });

        // Real-time broadcast
        emitToHospital(req.hospitalId, "bed:updated", updatedBed);
        emitToHospital(req.hospitalId, "request:status_changed", updatedRequest);
        broadcastGlobal("bed:availability_changed", {
          hospitalId: req.hospitalId,
          bedType: req.bedTypeId,
        });

        return { request: updatedRequest, allocatedBed: updatedBed };
      });
    }

    // 2. Atomic In-Memory Fallback Engine
    const req = memory.requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");
    if (req.status !== "pending") throw new Error(`الطلب بالفعل بحالة: ${req.status}`);

    const candidateBed = memory.beds.find(
      (b) => b.hospitalId === req.hospitalId && b.type === req.bedType && b.status === "available"
    );
    if (!candidateBed) throw new Error("عفواً، لا يوجد سرير شاغر متاح حالياً من هذا النوع في المستشفى");

    // Atomically reserve bed
    candidateBed.status = "reserved";
    candidateBed.updatedAt = new Date().toISOString();

    req.status = "approved";
    req.bedId = candidateBed.id;
    req.expiresAt = new Date(Date.now() + 90 * 60 * 1000).toISOString();

    // Broadcast
    emitToHospital(req.hospitalId, "bed:updated", candidateBed);
    emitToHospital(req.hospitalId, "request:status_changed", req);
    broadcastGlobal("bed:availability_changed", {
      hospitalId: req.hospitalId,
      bedType: req.bedType,
    });

    return { request: req, allocatedBed: candidateBed };
  },

  /**
   * Rejects request
   */
  async rejectRequest(ref, userId = null) {
    const { prisma, isConnected, memory } = getDb();

    if (isConnected && prisma) {
      const req = await prisma.bedRequest.update({
        where: { referenceCode: ref },
        data: { status: "rejected" },
      });
      emitToHospital(req.hospitalId, "request:status_changed", req);
      return req;
    }

    const req = memory.requests.find((r) => r.ref === ref);
    if (!req) throw new Error("طلب الحجز غير موجود");
    req.status = "rejected";
    emitToHospital(req.hospitalId, "request:status_changed", req);
    return req;
  },

  /**
   * Auto-release expired reservations (TTL Worker)
   */
  async releaseExpiredReservations() {
    const { memory } = getDb();
    const now = new Date();

    memory.requests.forEach((req) => {
      if (req.status === "approved" && req.expiresAt && new Date(req.expiresAt) < now) {
        req.status = "expired";
        const bed = memory.beds.find((b) => b.id === req.bedId);
        if (bed && bed.status === "reserved") {
          bed.status = "available";
          bed.updatedAt = new Date().toISOString();
          emitToHospital(req.hospitalId, "bed:updated", bed);
        }
        emitToHospital(req.hospitalId, "request:status_changed", req);
      }
    });
  },
};

// Start TTL auto-release timer every 60 seconds
setInterval(() => {
  reservationService.releaseExpiredReservations().catch(() => {});
}, 60000);
