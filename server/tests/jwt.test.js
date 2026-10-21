const { describe, it, before } = require("node:test");
const assert = require("node:assert/strict");
require("dotenv").config();

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-for-unit-tests";

const jwt = require("jsonwebtoken");
const { signAccessToken } = require("../middleware/authMiddleware");

describe("JWT", () => {
  it("signs token with userId payload", () => {
    const token = signAccessToken("507f1f77bcf86cd799439011");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    assert.equal(decoded.userId, "507f1f77bcf86cd799439011");
    assert.ok(decoded.exp);
  });
});
