const multer = require("multer");
const logger = require("../utils/logger");

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE"
      ? "Image must be 2 MB or smaller."
      : "The uploaded file could not be accepted.";
    return res.status(400).json({ message });
  }

  if (err.message && err.message.startsWith("Only JPEG")) {
    return res.status(400).json({ message: err.message });
  }

  logger.error("Unhandled application error", {
    method: req.method,
    path: req.path,
    message: err.message
  });

  const status = err.status || 500;
  res.status(status).json({
    message: status === 500 ? "An unexpected server error occurred." : err.message
  });
}

module.exports = errorHandler;
