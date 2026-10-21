const { ObjectId } = require("mongodb");
const ApiError = require("../utils/ApiError");
const {
  sendSuccess,
  toPublicComplaint,
  getComplaintCreatorId,
} = require("../utils/response");
const { parseObjectId } = require("../utils/objectId");
const { ROLES } = require("../constants/roles");
const { COMPLAINT_CATEGORIES } = require("../constants/categories");
const {
  COMPLAINT_STATUSES,
  isAllowedTransition,
} = require("../constants/complaintStatuses");
const {
  COMPLAINTS_COLLECTION,
  createComplaint,
  validateStatusValue,
  buildStatusHistoryEntry,
  buildAssignmentHistoryEntry,
} = require("../models/Complaint");
const { DEPARTMENTS_COLLECTION } = require("../models/Department");

function parsePagination(query) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  if (Number.isNaN(page) || page < 1) page = 1;
  if (Number.isNaN(limit) || limit < 1) limit = 20;
  if (limit > 100) limit = 100;
  return { page, limit, skip: (page - 1) * limit };
}

function citizenCreatorFilter(userId) {
  const oid = new ObjectId(userId);
  return {
    $or: [{ createdBy: oid }, { reportedBy: oid }],
  };
}

async function loadComplaintOr404(db, complaintId) {
  const complaint = await db.collection(COMPLAINTS_COLLECTION).findOne({
    _id: complaintId,
  });
  if (!complaint) {
    throw new ApiError(404, "Complaint not found");
  }
  return complaint;
}

function assertComplaintAccess(complaint, user) {
  if (user.role === ROLES.ADMIN) {
    return;
  }
  const creatorId = getComplaintCreatorId(complaint);
  if (creatorId !== user.id) {
    throw new ApiError(403, "Insufficient permissions");
  }
}

async function submitComplaint(req, res) {
  const db = req.app.locals.db;
  const complaint = createComplaint(req.body, req.user.id);

  const result = await db.collection(COMPLAINTS_COLLECTION).insertOne(complaint);

  sendSuccess(
    res,
    201,
    {
      complaint: toPublicComplaint({ _id: result.insertedId, ...complaint }),
    },
    "Complaint submitted successfully"
  );
}

async function listComplaints(req, res) {
  const db = req.app.locals.db;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = {};

  if (req.user.role === ROLES.CITIZEN) {
    Object.assign(filter, citizenCreatorFilter(req.user.id));
  }

  if (req.query.category) {
    if (!COMPLAINT_CATEGORIES.includes(req.query.category)) {
      throw new ApiError(400, "Invalid category");
    }
    filter.category = req.query.category;
  }

  if (req.query.status) {
    if (!COMPLAINT_STATUSES.includes(req.query.status) && req.query.status !== "reported") {
      throw new ApiError(400, "Invalid status");
    }
    filter.status = req.query.status;
  }

  if (req.query.departmentId) {
    if (req.user.role !== ROLES.ADMIN) {
      throw new ApiError(403, "Insufficient permissions");
    }
    filter.assignedDepartmentId = parseObjectId(req.query.departmentId, "department ID");
  }

  const collection = db.collection(COMPLAINTS_COLLECTION);
  const total = await collection.countDocuments(filter);
  const complaints = await collection
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();

  sendSuccess(res, 200, {
    page,
    limit,
    total,
    count: complaints.length,
    complaints: complaints.map(toPublicComplaint),
  });
}

async function getComplaintById(req, res) {
  const db = req.app.locals.db;
  const complaintId = parseObjectId(req.params.id, "complaint ID");
  const complaint = await loadComplaintOr404(db, complaintId);
  assertComplaintAccess(complaint, req.user);

  sendSuccess(res, 200, { complaint: toPublicComplaint(complaint) });
}

async function assignComplaint(req, res) {
  const db = req.app.locals.db;
  const complaintId = parseObjectId(req.params.id, "complaint ID");
  const { departmentId } = req.body;

  if (!departmentId) {
    throw new ApiError(400, "departmentId is required");
  }

  const departmentObjectId = parseObjectId(departmentId, "department ID");
  const complaint = await loadComplaintOr404(db, complaintId);

  const department = await db.collection(DEPARTMENTS_COLLECTION).findOne({
    _id: departmentObjectId,
  });

  if (!department) {
    throw new ApiError(404, "Department not found");
  }

  if (!department.isActive) {
    throw new ApiError(400, "Cannot assign to an inactive department");
  }

  if (
    department.supportedCategories?.length &&
    !department.supportedCategories.includes(complaint.category)
  ) {
    throw new ApiError(
      400,
      "Department does not support this complaint category"
    );
  }

  const historyEntry = buildAssignmentHistoryEntry({
    departmentId: departmentObjectId,
    departmentName: department.name,
    changedBy: req.user.id,
  });

  const updated = await db.collection(COMPLAINTS_COLLECTION).findOneAndUpdate(
    { _id: complaintId },
    {
      $set: {
        assignedDepartmentId: departmentObjectId,
        updatedAt: new Date(),
      },
      $push: {
        statusHistory: historyEntry,
      },
    },
    { returnDocument: "after" }
  );

  sendSuccess(res, 200, { complaint: toPublicComplaint(updated) });
}

async function updateComplaintStatus(req, res) {
  const db = req.app.locals.db;
  const complaintId = parseObjectId(req.params.id, "complaint ID");
  const { status, note } = req.body;

  if (!status) {
    throw new ApiError(400, "status is required");
  }

  if (!validateStatusValue(status)) {
    throw new ApiError(400, "Invalid status");
  }

  const complaint = await loadComplaintOr404(db, complaintId);

  if (!isAllowedTransition(complaint.status, status)) {
    throw new ApiError(400, "Status transition not allowed");
  }

  const historyEntry = buildStatusHistoryEntry({
    status,
    changedBy: req.user.id,
    note,
  });

  const updated = await db.collection(COMPLAINTS_COLLECTION).findOneAndUpdate(
    { _id: complaintId },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
      $push: {
        statusHistory: historyEntry,
      },
    },
    { returnDocument: "after" }
  );

  sendSuccess(res, 200, { complaint: toPublicComplaint(updated) });
}

async function getComplaintHistory(req, res) {
  const db = req.app.locals.db;
  const complaintId = parseObjectId(req.params.id, "complaint ID");
  const complaint = await loadComplaintOr404(db, complaintId);
  assertComplaintAccess(complaint, req.user);

  const history = (complaint.statusHistory || []).map((entry) => ({
    type: entry.type || "status",
    status: entry.status,
    departmentId: entry.departmentId ? entry.departmentId.toString() : undefined,
    departmentName: entry.departmentName,
    changedBy: entry.changedBy ? entry.changedBy.toString() : null,
    changedAt: entry.changedAt,
    note: entry.note || "",
  }));

  sendSuccess(res, 200, {
    complaintId: complaint._id.toString(),
    history,
  });
}

module.exports = {
  submitComplaint,
  listComplaints,
  getComplaintById,
  assignComplaint,
  updateComplaintStatus,
  getComplaintHistory,
};
