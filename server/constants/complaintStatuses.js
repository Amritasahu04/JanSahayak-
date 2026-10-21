const COMPLAINT_STATUSES = Object.freeze([
  "submitted",
  "acknowledged",
  "in_progress",
  "resolved",
  "rejected",
]);

/** Legacy status stored on older complaint documents */
const LEGACY_STATUS_REPORTED = "reported";

const STATUS_TRANSITIONS = Object.freeze({
  submitted: ["acknowledged", "rejected"],
  [LEGACY_STATUS_REPORTED]: ["acknowledged", "rejected"],
  acknowledged: ["in_progress", "rejected"],
  in_progress: ["resolved", "rejected"],
  resolved: [],
  rejected: [],
});

function normalizeStatus(status) {
  if (status === LEGACY_STATUS_REPORTED) {
    return "submitted";
  }
  return status;
}

function isAllowedTransition(fromStatus, toStatus) {
  const from = fromStatus === LEGACY_STATUS_REPORTED ? LEGACY_STATUS_REPORTED : fromStatus;
  const allowed = STATUS_TRANSITIONS[from];
  if (!allowed) {
    return false;
  }
  return allowed.includes(toStatus);
}

module.exports = {
  COMPLAINT_STATUSES,
  LEGACY_STATUS_REPORTED,
  STATUS_TRANSITIONS,
  normalizeStatus,
  isAllowedTransition,
};
