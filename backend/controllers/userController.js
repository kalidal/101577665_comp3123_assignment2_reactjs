const User = require("../models/User");
const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

async function signup(req, res, next) {
  try {
    const { username, email, password } = req.body;
    const existing = await User.findOne({ $or: [{ username }, { email: email.toLowerCase() }] });
    if (existing) return res.status(409).json({ message: "Username or email already exists." });

    const user = await User.create({ username, email, password });
    logger.info("User registered", { userId: user._id.toString() });
    return res.status(201).json({
      message: "Registration successful.",
      user: { id: user._id, username: user.username, email: user.email }
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Username or email already exists." });
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { identifier, password } = req.body;
    const user = await User.findOne({
      $or: [{ username: identifier }, { email: identifier.toLowerCase() }]
    }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      logger.warn("Failed login attempt");
      return res.status(401).json({ message: "Invalid username/email or password." });
    }

    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    logger.info("User login successful", { userId: user._id.toString() });
    return res.status(200).json({
      message: "Login successful.",
      token,
      user: { id: user._id, username: user.username, email: user.email }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { signup, login };
