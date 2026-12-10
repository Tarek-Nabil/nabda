// Nabda Socket.IO Real-Time Client (JavaScript Only)
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    try {
      socketInstance = io(SOCKET_URL, {
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        transports: ["websocket", "polling"],
      });

      socketInstance.on("connect", () => {
        console.log("⚡ Connected to Nabda Real-Time Socket Gateway:", socketInstance.id);
      });

      socketInstance.on("connect_error", (err) => {
        // Silently handle if backend is not started in offline demo
        // console.warn("Socket connection note (backend may be offline):", err.message);
      });
    } catch (e) {
      console.warn("Socket initialization skipped:", e.message);
    }
  }
  return socketInstance;
}

export function subscribeToHospital(hospitalId, onUpdate) {
  const socket = getSocket();
  if (!socket) return () => {};

  socket.emit("join:hospital", hospitalId);

  const bedListener = (data) => onUpdate({ type: "BED_UPDATED", data });
  const reqListener = (data) => onUpdate({ type: "NEW_REQUEST", data });
  const statusListener = (data) => onUpdate({ type: "REQUEST_STATUS", data });

  socket.on("bed:updated", bedListener);
  socket.on("request:new", reqListener);
  socket.on("request:status_changed", statusListener);

  return () => {
    socket.emit("leave:hospital", hospitalId);
    socket.off("bed:updated", bedListener);
    socket.off("request:new", reqListener);
    socket.off("request:status_changed", statusListener);
  };
}
