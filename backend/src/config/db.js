// Nabda Database Connection Layer (JavaScript ES Modules)
import { PrismaClient } from "@prisma/client";
import { INITIAL_HOSPITALS, seedBeds, seedReviews } from "../data/seedData.js";

let prismaInstance = null;
let isPrismaConnected = false;

// In-Memory Database store (active when PostgreSQL server is not connected)
export const memoryDb = {
  hospitals: [...INITIAL_HOSPITALS],
  beds: seedBeds(),
  requests: [],
  reviews: seedReviews(),
  users: [
    {
      id: "u-1",
      hospitalId: "minya-intl",
      fullName: "طاقم مستشفى المنيا الدولي",
      email: "staff@minya.eg",
      // bcrypt hash for "password123"
      passwordHash: "$2a$10$w3U/l36wYQy8pLqG1q3wUeGz8U1q3wUeGz8U1q3wUeGz8U1q3wUeG",
      role: "HOSPITAL_STAFF",
    },
    {
      id: "u-admin",
      hospitalId: null,
      fullName: "مشرف المنصة المركزي",
      email: "admin@nabda.eg",
      passwordHash: "$2a$10$w3U/l36wYQy8pLqG1q3wUeGz8U1q3wUeGz8U1q3wUeGz8U1q3wUeG",
      role: "SUPERADMIN",
    },
  ],
  auditLogs: [],
};

try {
  prismaInstance = new PrismaClient();
} catch (e) {
  // Prisma client may not be generated yet before prisma generate is called
}

export async function connectDb() {
  if (prismaInstance) {
    try {
      await prismaInstance.$connect();
      isPrismaConnected = true;
      console.log("✅ Connected to PostgreSQL Database via Prisma");
    } catch (err) {
      console.warn("⚠️ PostgreSQL connection failed. Active Mode: Resilient In-Memory Database Engine.");
      isPrismaConnected = false;
    }
  } else {
    console.warn("⚠️ Prisma client not initialized. Active Mode: Resilient In-Memory Database Engine.");
  }
}

export function getDb() {
  return { prisma: prismaInstance, isConnected: isPrismaConnected, memory: memoryDb };
}
