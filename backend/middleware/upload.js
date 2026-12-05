
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const uploadDir = path.join(__dirname, "..", "uploads");

fs.mkdirSync(uploadDir, { recursive: true });

// Only accept the three permitted image MIME types.
const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },

  // Do not trust the original filename or extension.
  // Use a temporary, randomly generated filename.
  filename: (_req, _file, cb) => {
    cb(null, `${randomUUID()}.upload`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024 // 2 MB
  },

  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error(
        "Only JPEG, PNG and WebP images are allowed."
      );

      error.status = 400;
      return cb(error);
    }

    cb(null, true);
  }
});

// Verify the actual contents of the uploaded file.
async function verifyImage(req, res, next) {
  if (!req.file) {
    return next();
  }

  try {
    // file-type v22 is an ES module, so use dynamic import.
    const { fileTypeFromFile } = await import("file-type");

    const detectedType = await fileTypeFromFile(req.file.path);

    const allowedExtensions = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    };

    const extension = detectedType
      ? allowedExtensions[detectedType.mime]
      : null;

    // Reject files that are not genuine supported images.
    if (!extension) {
      await fs.promises.unlink(req.file.path).catch(() => {});

      const error = new Error(
        "The uploaded file must be a valid JPEG, PNG or WebP image."
      );

      error.status = 400;
      return next(error);
    }

    // Give the verified image a new, unique filename.
    const filename = `${randomUUID()}.${extension}`;
    const newPath = path.join(uploadDir, filename);

    await fs.promises.rename(req.file.path, newPath);

    // Update the file information used by the employee controller.
    req.file.filename = filename;
    req.file.path = newPath;
    req.file.mimetype = detectedType.mime;

    next();
  } catch (error) {
    // Clean up the uploaded file if verification fails.
    if (req.file?.path) {
      await fs.promises.unlink(req.file.path).catch(() => {});
    }

    next(error);
  }
}

// Attach verification middleware to the upload function.
upload.verifyImage = verifyImage;

module.exports = upload;
