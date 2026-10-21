const express = require("express");
const { body } = require("express-validator");
const asyncHandler = require("../utils/asyncHandler");
const validateRequest = require("../middleware/validateRequest");
const { authenticate } = require("../middleware/authMiddleware");
const { authRateLimiter } = require("../middleware/rateLimiters");
const authController = require("../controllers/authController");

const router = express.Router();

router.post(
  "/register",
  authRateLimiter,
  [
    body("name").trim().isLength({ min: 2, max: 100 }),
    body("email").trim().isEmail().normalizeEmail(),
    body("password").isLength({ min: 8, max: 128 }),
    validateRequest,
  ],
  asyncHandler(authController.register)
);

router.post(
  "/login",
  authRateLimiter,
  [
    body("email").trim().isEmail().normalizeEmail(),
    body("password").notEmpty(),
    validateRequest,
  ],
  asyncHandler(authController.login)
);

router.get("/me", authenticate, asyncHandler(authController.getMe));

module.exports = router;
