const router = require("express").Router();
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");
const { signup, login } = require("../controllers/userController");
const validate = require("../middleware/validate");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many authentication attempts. Please try again later." }
});

router.post("/signup", authLimiter,
  body("username").trim().isLength({ min: 3, max: 30 }).withMessage("Username must be 3–30 characters."),
  body("email").trim().isEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 8, max: 72 }).withMessage("Password must be at least 8 characters."),
  validate, signup
);

router.post("/login", authLimiter,
  body("identifier").trim().notEmpty().withMessage("Username or email is required."),
  body("password").notEmpty().withMessage("Password is required."),
  validate, login
);

module.exports = router;
