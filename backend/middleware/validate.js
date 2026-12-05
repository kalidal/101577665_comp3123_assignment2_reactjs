
const { validationResult } = require("express-validator");
const fs = require("fs");

function validate(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Remove an uploaded image if the employee fields are invalid.
    const sendValidationResponse = () => {
      return res.status(400).json({
        message: "Validation failed.",
        errors: errors.array().map(error => ({
          field: error.path,
          message: error.msg
        }))
      });
    };

    if (req.file?.path) {
      return fs.promises
        .unlink(req.file.path)
        .catch(() => {})
        .finally(sendValidationResponse);
    }

    return sendValidationResponse();
  }

  next();
}

module.exports = validate;
