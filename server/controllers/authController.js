const ApiError = require("../utils/ApiError");
const { sendSuccess, toPublicUser } = require("../utils/response");
const {
  USERS_COLLECTION,
  normalizeEmail,
  validateRegistrationInput,
  hashPassword,
  verifyPassword,
  buildUserDocument,
  isDuplicateKeyError,
} = require("../models/User");
const { ROLES } = require("../constants/roles");
const { signAccessToken } = require("../middleware/authMiddleware");

async function register(req, res) {
  const { name, email, password, role } = req.body;

  if (role && role !== ROLES.CITIZEN) {
    throw new ApiError(403, "Cannot register with elevated role");
  }

  const validationErrors = validateRegistrationInput({ name, email, password });
  if (validationErrors.length) {
    throw new ApiError(400, "Validation failed", validationErrors);
  }

  const db = req.app.locals.db;
  const normalizedEmail = normalizeEmail(email);

  const existing = await db.collection(USERS_COLLECTION).findOne({
    email: normalizedEmail,
  });
  if (existing) {
    throw new ApiError(409, "Email is already registered");
  }

  const passwordHash = await hashPassword(password);
  const userDoc = buildUserDocument({
    name,
    email: normalizedEmail,
    passwordHash,
    role: ROLES.CITIZEN,
  });

  let insertResult;
  try {
    insertResult = await db.collection(USERS_COLLECTION).insertOne(userDoc);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "Email is already registered");
    }
    throw error;
  }

  const user = { _id: insertResult.insertedId, ...userDoc };
  const token = signAccessToken(user._id);

  sendSuccess(
    res,
    201,
    { token, user: toPublicUser(user) },
    "Registration successful"
  );
}

async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const db = req.app.locals.db;
  const normalizedEmail = normalizeEmail(email);

  const user = await db.collection(USERS_COLLECTION).findOne({
    email: normalizedEmail,
  });

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "Account is inactive");
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = signAccessToken(user._id);

  sendSuccess(res, 200, { token, user: toPublicUser(user) }, "Login successful");
}

async function getMe(req, res) {
  const db = req.app.locals.db;
  const { ObjectId } = require("mongodb");
  const user = await db.collection(USERS_COLLECTION).findOne({
    _id: new ObjectId(req.user.id),
  });

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid credentials");
  }

  sendSuccess(res, 200, { user: toPublicUser(user) });
}

module.exports = { register, login, getMe };
