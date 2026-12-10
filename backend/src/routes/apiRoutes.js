// Nabda Central API Routes (JavaScript ES Modules)
import express from "express";
import { hospitalController } from "../controllers/hospitalController.js";
import { bedController, dashboardController } from "../controllers/bedController.js";
import { requestController, reviewController, authController } from "../controllers/requestController.js";
import { authenticate, authorizeRoles, hospitalAccessCheck } from "../middleware/auth.js";
import { getDb } from "../config/db.js";
import { INITIAL_HOSPITALS, seedBeds, seedReviews } from "../data/seedData.js";

const router = express.Router();

// Public Patient Endpoints
router.get("/hospitals", hospitalController.getAll);
router.get("/hospitals/:id", hospitalController.getById);
router.get("/beds/search", hospitalController.searchBeds);

router.post("/requests", requestController.create);
router.get("/requests", requestController.getAll);
router.get("/requests/:ref", requestController.getByRef);

router.post("/reviews", reviewController.create);
router.post("/reviews/:id/like", reviewController.like);

// Auth Endpoint
router.post("/auth/login", authController.login);

// Hospital Management & Dashboard Endpoints
router.get("/dashboard/:hospitalId", dashboardController.getDashboard);
router.patch("/beds/:id/status", bedController.updateStatus);
router.post("/hospitals/:hospitalId/beds", bedController.addBed);

router.post("/requests/:ref/approve", requestController.approve);
router.post("/requests/:ref/reject", requestController.reject);

// Demo System Reset Endpoint
router.post("/system/reset", (req, res) => {
  const { memory } = getDb();
  memory.hospitals = [...INITIAL_HOSPITALS];
  memory.beds = seedBeds();
  memory.requests = [];
  memory.reviews = seedReviews();
  res.json({ success: true, message: "تمت إعادة ضبط البيانات الافتراضية بنجاح" });
});

export default router;
