// Nabda Request, Review & Auth Controllers (JavaScript ES Modules)
import { getDb } from "../config/db.js";
import { reservationService } from "../services/reservationService.js";
import { emitToHospital } from "../sockets/socketManager.js";
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";

export const requestController = {
  async create(req, res) {
    const { memory } = getDb();
    const { hospitalId, bedType, patientName, phone, notes } = req.body;

    if (!hospitalId || !bedType || !patientName || !phone) {
      return res.status(400).json({ error: "جميع الحقول الإلزامية مطلوبة" });
    }

    const stamp = `${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}`;
    const seq = String(memory.requests.length + 1).padStart(3, "0");
    const ref = `NBD-${stamp}-${seq}`;

    const newRequest = {
      id: `req-${Date.now()}`,
      ref,
      hospitalId,
      bedType,
      patientName,
      phone,
      notes: notes || "",
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    memory.requests.unshift(newRequest);
    emitToHospital(hospitalId, "request:new", newRequest);

    res.status(201).json({ success: true, request: newRequest, ref });
  },

  async getAll(req, res) {
    const { memory } = getDb();
    res.json(memory.requests);
  },

  async getByRef(req, res) {
    const { memory } = getDb();
    const request = memory.requests.find((r) => r.ref === req.params.ref);
    if (!request) return res.status(404).json({ error: "طلب الحجز غير موجود" });

    const hospital = memory.hospitals.find((h) => h.id === request.hospitalId);
    res.json({ ...request, hospital });
  },

  async approve(req, res, next) {
    try {
      const result = await reservationService.approveRequest(req.params.ref, req.user?.id);
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async reject(req, res, next) {
    try {
      const result = await reservationService.rejectRequest(req.params.ref, req.user?.id);
      res.json({ success: true, request: result });
    } catch (err) {
      next(err);
    }
  },
};

export const reviewController = {
  async create(req, res) {
    const { memory } = getDb();
    const { hospitalId, authorName, relation, rating, comment } = req.body;

    if (!hospitalId || !authorName || !comment) {
      return res.status(400).json({ error: "الاسم والمستشفى والتعليق حقول إلزامية" });
    }

    const newRev = {
      id: "rev-" + Date.now(),
      hospitalId,
      authorName,
      relation: relation || "مريض سابق",
      rating: parseInt(rating, 10) || 5,
      comment,
      likes: 0,
      createdAt: new Date().toISOString(),
      timeAgoText: "الآن",
      gender: "male",
    };

    memory.reviews.unshift(newRev);
    res.status(201).json(newRev);
  },

  async like(req, res) {
    const { memory } = getDb();
    const rev = memory.reviews.find((r) => r.id === req.params.id);
    if (!rev) return res.status(404).json({ error: "التقييم غير موجود" });

    rev.likes = (rev.likes || 0) + 1;
    res.json(rev);
  },
};

export const authController = {
  async login(req, res) {
    const { email, password } = req.body;

    // Hardcoded test staff credentials for PSED16 demonstration
    if (email === "staff@minya.eg" || email === "admin@nabda.eg") {
      const user = {
        id: email === "admin@nabda.eg" ? "u-admin" : "u-staff",
        name: email === "admin@nabda.eg" ? "مشرف المنصة المركزي" : "طاقم مستشفى المنيا الدولي",
        email,
        role: email === "admin@nabda.eg" ? "SUPERADMIN" : "HOSPITAL_STAFF",
        hospitalId: email === "admin@nabda.eg" ? null : "minya-intl",
      };

      const token = jwt.sign(
        { id: user.id, role: user.role, hospitalId: user.hospitalId },
        ENV.JWT_SECRET,
        { expiresIn: ENV.JWT_EXPIRES_IN }
      );

      return res.json({ success: true, token, user });
    }

    return res.status(401).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
  },
};
