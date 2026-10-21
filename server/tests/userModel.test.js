const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  hashPassword,
  verifyPassword,
  validateRegistrationInput,
  normalizeEmail,
} = require("../models/User");

describe("User model helpers", () => {
  it("normalizes email", () => {
    assert.equal(normalizeEmail("  User@Example.COM "), "user@example.com");
  });

  it("validates registration input", () => {
    const errors = validateRegistrationInput({
      name: "A",
      email: "bad",
      password: "short",
    });
    assert.ok(errors.length >= 2);
  });

  it("hashes and verifies password", async () => {
    const hash = await hashPassword("secure-password-1");
    assert.notEqual(hash, "secure-password-1");
    assert.equal(await verifyPassword("secure-password-1", hash), true);
    assert.equal(await verifyPassword("wrong-password", hash), false);
  });
});
