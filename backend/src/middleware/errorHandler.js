const multer = require("multer");

function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode === 500) {
    console.error(err);
  }

  // Only messages from our own ApiError (4xx, expected/validation errors) are safe to
  // expose to clients. Anything else (Prisma errors, stack traces, etc.) could leak
  // internal details, so unexpected 500s get a generic message instead.
  const message = statusCode === 500 ? "Internal server error" : err.message;

  res.status(statusCode).json({ message });
}

module.exports = { notFound, errorHandler };
