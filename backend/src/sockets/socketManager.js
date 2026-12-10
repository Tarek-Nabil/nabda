// Nabda Real-Time Socket.IO Manager (JavaScript ES Modules)
import { Server } from "socket.io";
import { ENV } from "../config/env.js";

let ioInstance = null;

export function initSocketServer(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PATCH"],
    },
  });

  ioInstance.on("connection", (socket) => {
    // console.log("Client connected to Socket.IO:", socket.id);

    socket.on("join:hospital", (hospitalId) => {
      socket.join(`hospital:${hospitalId}`);
      // console.log(`Socket ${socket.id} joined hospital room: hospital:${hospitalId}`);
    });

    socket.on("leave:hospital", (hospitalId) => {
      socket.leave(`hospital:${hospitalId}`);
    });

    socket.on("disconnect", () => {
      // console.log("Client disconnected:", socket.id);
    });
  });

  return ioInstance;
}

export function emitToHospital(hospitalId, event, data) {
  if (ioInstance) {
    ioInstance.to(`hospital:${hospitalId}`).emit(event, data);
    ioInstance.emit("global:feed", { hospitalId, event, data });
  }
}

export function broadcastGlobal(event, data) {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
}
