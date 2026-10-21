const bcrypt = require("bcryptjs");
const { ROLES } = require("../constants/roles");

const USERS_COLLECTION = "users";
const BCRYPT_ROUNDS = 12;

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function validateRegistrationInput({ name, email, password }) {
  const errors = [];
  if (!name || typeof name !== "string" || name.trim().length < 2) {
    errors.push({ field: "name", message: "Name must be at least 2 characters" });
  }
  if (!email || typeof email !== "string") {
    errors.push({ field: "email", message: "Email is required" });
  } else {
    const normalized = normalizeEmail(email);
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(normalized)) {
      errors.push({ field: "email", message: "Invalid email format" });
    }
  }
  if (!password || typeof password !== "string" || password.length < 8) {
    errors.push({
      field: "password",
      message: "Password must be at least 8 characters",
    });
  }
  return errors;
}

async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
}

async function verifyPassword(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}

function buildUserDocument({ name, email, passwordHash, role = ROLES.CITIZEN }) {
  const now = new Date();
  return {
    name: name.trim(),
    email: normalizeEmail(email),
    passwordHash,
    role,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

function isDuplicateKeyError(error) {
  return error && error.code === 11000;
}

module.exports = {
  USERS_COLLECTION,
  normalizeEmail,
  validateRegistrationInput,
  hashPassword,
  verifyPassword,
  buildUserDocument,
  isDuplicateKeyError,
};
