const ApiError = require("../utils/ApiError");
const { sendSuccess, toPublicDepartment } = require("../utils/response");
const { parseObjectId } = require("../utils/objectId");
const {
  DEPARTMENTS_COLLECTION,
  validateDepartmentInput,
  buildDepartmentDocument,
  normalizeDepartmentName,
  isDuplicateKeyError,
} = require("../models/Department");
const { COMPLAINTS_COLLECTION } = require("../models/Complaint");

async function listDepartments(req, res) {
  const db = req.app.locals.db;
  const isAdmin = req.user?.role === "admin";

  const filter = isAdmin ? {} : { isActive: true };

  const departments = await db
    .collection(DEPARTMENTS_COLLECTION)
    .find(filter)
    .sort({ name: 1 })
    .toArray();

  sendSuccess(res, 200, {
    count: departments.length,
    departments: departments.map(toPublicDepartment),
  });
}

async function getDepartmentById(req, res) {
  const db = req.app.locals.db;
  const departmentId = parseObjectId(req.params.id, "department ID");

  const department = await db.collection(DEPARTMENTS_COLLECTION).findOne({
    _id: departmentId,
  });

  if (!department) {
    throw new ApiError(404, "Department not found");
  }

  if (!department.isActive && req.user.role !== "admin") {
    throw new ApiError(404, "Department not found");
  }

  sendSuccess(res, 200, { department: toPublicDepartment(department) });
}

async function createDepartment(req, res) {
  const { name, description, supportedCategories } = req.body;

  const validationErrors = validateDepartmentInput({
    name,
    description,
    supportedCategories,
  });
  if (validationErrors.length) {
    throw new ApiError(400, "Validation failed", validationErrors);
  }

  const db = req.app.locals.db;
  const doc = buildDepartmentDocument({ name, description, supportedCategories });

  let result;
  try {
    result = await db.collection(DEPARTMENTS_COLLECTION).insertOne(doc);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(409, "Department name already exists");
    }
    throw error;
  }

  sendSuccess(
    res,
    201,
    { department: toPublicDepartment({ _id: result.insertedId, ...doc }) },
    "Department created"
  );
}

async function updateDepartment(req, res) {
  const db = req.app.locals.db;
  const departmentId = parseObjectId(req.params.id, "department ID");

  const allowedFields = [
    "name",
    "description",
    "supportedCategories",
    "isActive",
  ];

  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new ApiError(400, "Request body must be a JSON object");
  }

  const suppliedFields = Object.keys(body);

  if (suppliedFields.length === 0) {
    throw new ApiError(400, "Request body cannot be empty");
  }

  const unexpectedFields = suppliedFields.filter(
    (field) => !allowedFields.includes(field)
  );

  if (unexpectedFields.length > 0) {
    throw new ApiError(400, "Unexpected fields in request", {
      fields: unexpectedFields,
    });
  }

  // Build an explicit update object.
  // Never pass the entire request body directly to MongoDB.
  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      updates[field] = body[field];
    }
  }

  // Validate all supplied fields together.
  const validationErrors = validateDepartmentInput(updates);

  if (validationErrors.length > 0) {
    throw new ApiError(
      400,
      "Validation failed",
      validationErrors
    );
  }

  // Normalize the department name before updating.
  if (updates.name !== undefined) {
    updates.name = normalizeDepartmentName(updates.name);
  }

  // Normalize the description.
  if (updates.description !== undefined) {
    updates.description = updates.description.trim();
  }

  // Prevent deactivation while unresolved complaints remain assigned.
  if (updates.isActive === false) {
    const assignedCount = await db
      .collection(COMPLAINTS_COLLECTION)
      .countDocuments({
        assignedDepartmentId: departmentId,
        status: {
          $nin: ["resolved", "rejected"],
        },
      });

    if (assignedCount > 0) {
      throw new ApiError(
        409,
        "Cannot deactivate department with active complaint assignments"
      );
    }
  }

  updates.updatedAt = new Date();

  let updated;

  try {
    updated = await db
      .collection(DEPARTMENTS_COLLECTION)
      .findOneAndUpdate(
        { _id: departmentId },
        { $set: updates },
        { returnDocument: "after" }
      );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new ApiError(
        409,
        "Department name already exists"
      );
    }

    throw error;
  }

  if (!updated) {
    throw new ApiError(404, "Department not found");
  }

  sendSuccess(res, 200, {
    department: toPublicDepartment(updated),
  });
}

module.exports = {
  listDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
};
