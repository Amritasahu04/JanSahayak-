const { ObjectId } = require("mongodb");
const { COMPLAINT_STATUSES } = require("../constants/complaintStatuses");

const COMPLAINTS_COLLECTION = "complaints";

function createInitialHistoryEntry(userId, note) {
  return {
    type: "status",
    status: "submitted",
    changedBy: new ObjectId(userId),
    changedAt: new Date(),
    note: note || "Complaint submitted",
  };
}

function createComplaint(data, userId) {
  if (!userId) {
    throw new Error("createdBy requires authenticated user");
  }

  const now = new Date();
  const createdBy = new ObjectId(userId);

  return {
    title: data.title.trim(),
    description: data.description.trim(),
    category: data.category,
    location: {
      area: data.location.area.trim(),
      city: data.location.city.trim(),
      latitude: data.location.latitude,
      longitude: data.location.longitude,
    },
    status: "submitted",
    priority: "normal",
    createdBy,
    assignedDepartmentId: null,
    statusHistory: [createInitialHistoryEntry(userId)],
    createdAt: now,
    updatedAt: now,
  };
}

function validateStatusValue(status) {
  return COMPLAINT_STATUSES.includes(status);
}

function buildStatusHistoryEntry({ status, changedBy, note }) {
  return {
    type: "status",
    status,
    changedBy: new ObjectId(changedBy),
    changedAt: new Date(),
    note: note || "",
  };
}

function buildAssignmentHistoryEntry({ departmentId, departmentName, changedBy, note }) {
  return {
    type: "assignment",
    departmentId: new ObjectId(departmentId),
    departmentName: departmentName || "",
    changedBy: new ObjectId(changedBy),
    changedAt: new Date(),
    note: note || "Complaint assigned to department",
  };
}

module.exports = {
  COMPLAINTS_COLLECTION,
  createComplaint,
  validateStatusValue,
  buildStatusHistoryEntry,
  buildAssignmentHistoryEntry,
};
