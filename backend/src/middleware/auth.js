// Nabda Authentication & RBAC Middleware (JavaScript ES Modules)
import jwt from "jsonwebtoken";
import { ENV } from "../config/env.js";

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "غير مصرح — يرجى تسجيل الدخول أولاً" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: "جلسة العمل منتهية أو التوكن غير صالح" });
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "ليس لديك الصلاحية لتنفيذ هذا الإجراء" });
    }
    next();
  };
}

export function hospitalAccessCheck(req, res, next) {
  const hospitalIdParam = req.params.hospitalId || req.params.id || req.body.hospitalId;
  if (!hospitalIdParam) return next();

  if (req.user.role === "SUPERADMIN") return next();

  if (req.user.hospitalId !== hospitalIdParam) {
    return res.status(403).json({ error: "غير مصرح لك بإدارة مستشفى آخر" });
  }
  next();
}
