// Nabda Main Server Entry Point (JavaScript ES Modules)
import http from "http";
import app from "./app.js";
import { ENV } from "./config/env.js";
import { connectDb } from "./config/db.js";
import { initSocketServer } from "./sockets/socketManager.js";

const server = http.createServer(app);

// Initialize Real-Time WebSockets
initSocketServer(server);

// Start Server
async function startServer() {
  await connectDb();

  server.listen(ENV.PORT, () => {
    console.log(`===============================================`);
    console.log(`🚀 Nabda Healthcare API Server Running`);
    console.log(`🌐 URL: http://localhost:${ENV.PORT}`);
    console.log(`📡 Socket.IO: Ready on port ${ENV.PORT}`);
    console.log(`🏥 Mode: PSED16 Production-Ready Architecture`);
    console.log(`===============================================`);
  });
}

startServer();
