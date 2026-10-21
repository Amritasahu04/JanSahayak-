const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  isAllowedTransition,
  normalizeStatus,
  LEGACY_STATUS_REPORTED,
} = require("../constants/complaintStatuses");

describe("complaint status transitions", () => {
  it("normalizes legacy reported status", () => {
    assert.equal(normalizeStatus(LEGACY_STATUS_REPORTED), "submitted");
  });

  it("allows submitted to acknowledged", () => {
    assert.equal(isAllowedTransition("submitted", "acknowledged"), true);
  });

  it("allows legacy reported to acknowledged", () => {
    assert.equal(isAllowedTransition(LEGACY_STATUS_REPORTED, "acknowledged"), true);
  });

  it("denies submitted to resolved", () => {
    assert.equal(isAllowedTransition("submitted", "resolved"), false);
  });

  it("allows in_progress to resolved", () => {
    assert.equal(isAllowedTransition("in_progress", "resolved"), true);
  });

  it("denies transitions from resolved", () => {
    assert.equal(isAllowedTransition("resolved", "submitted"), false);
  });
});
