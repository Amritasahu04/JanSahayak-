const jwt = require("jsonwebtoken");
const ApiError = require("../utils/ApiError");
const { USERS_COLLECTION } = require("../models/User");
const { parseObjectId } = require("../utils/objectId");
const { ROLES } = require("../constants/roles");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return secret;
}

function signAccessToken(userId) {
  return jwt.sign(
    { userId: userId.toString() },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

async function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authentication required"));
  }

  const token = header.slice(7).trim();
  if (!token) {
    return next(new ApiError(401, "Authentication required"));
  }

  let payload;
  try {
    payload = jwt.verify(token, getJwtSecret());
  } catch (error) {
    return next(error);
  }

  if (!payload.userId) {
    return next(new ApiError(401, "Invalid token"));
  }

  let userObjectId;
  try {
    userObjectId = parseObjectId(payload.userId, "user ID");
  } catch {
    return next(new ApiError(401, "Invalid token"));
  }

  const db = req.app.locals.db;
  const user = await db.collection(USERS_COLLECTION).findOne({
    _id: userObjectId,
  });

  if (!user || !user.isActive) {
    return next(new ApiError(401, "Invalid credentials"));
  }

  req.user = {
    id: user._id.toString(),
    role: user.role,
    email: user.email,
    name: user.name,
  };

  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Insufficient permissions"));
    }
    next();
  };
}

function authorizeAdmin(req, res, next) {
  return authorize(ROLES.ADMIN)(req, res, next);
}

module.exports = {
  authenticate,
  authorize,
  authorizeAdmin,
  signAccessToken,
};
