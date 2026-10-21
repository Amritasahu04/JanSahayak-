function sendSuccess(res, statusCode, data, message) {
  const body = { success: true, data };
  if (message) {
    body.message = message;
  }
  return res.status(statusCode).json(body);
}

function toPublicUser(user) {
  if (!user) {
    return null;
  }
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function getComplaintCreatorId(complaint) {
  if (!complaint) {
    return null;
  }
  const id = complaint.createdBy ?? complaint.reportedBy;
  return id ? id.toString() : null;
}

function toPublicComplaint(complaint) {
  if (!complaint) {
    return null;
  }
  const { normalizeStatus } = require("../constants/complaintStatuses");
  return {
    id: complaint._id.toString(),
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    location: complaint.location,
    status: normalizeStatus(complaint.status),
    priority: complaint.priority ?? "normal",
    createdBy: getComplaintCreatorId(complaint),
    assignedDepartmentId: complaint.assignedDepartmentId
      ? complaint.assignedDepartmentId.toString()
      : null,
    createdAt: complaint.createdAt,
    updatedAt: complaint.updatedAt,
  };
}

function toPublicDepartment(department) {
  if (!department) {
    return null;
  }
  return {
    id: department._id.toString(),
    name: department.name,
    description: department.description,
    supportedCategories: department.supportedCategories,
    isActive: department.isActive,
    createdAt: department.createdAt,
    updatedAt: department.updatedAt,
  };
}

module.exports = {
  sendSuccess,
  toPublicUser,
  toPublicComplaint,
  toPublicDepartment,
  getComplaintCreatorId,
};
