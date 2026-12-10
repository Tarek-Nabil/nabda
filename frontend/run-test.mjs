// Runner using Vite's native module loader (SSR environment)
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  await server.ssrLoadModule("./test-final-verification.mjs");
} catch (err) {
  console.error("Test execution failed:", err);
  process.exitCode = 1;
} finally {
  await server.close();
}
