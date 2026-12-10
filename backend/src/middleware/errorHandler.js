// Nabda Error Handling Middleware (JavaScript ES Modules)

export function errorHandler(err, req, res, next) {
  console.error("API Error caught:", err);

  const status = err.status || 500;
  const message = err.message || "حدث خطأ غير متوقع في الخادم";

  res.status(status).json({
    success: false,
    error: message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
}
