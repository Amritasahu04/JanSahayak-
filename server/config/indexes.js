const { USERS_COLLECTION } = require("../models/User");
const { COMPLAINTS_COLLECTION } = require("../models/Complaint");
const { DEPARTMENTS_COLLECTION } = require("../models/Department");

async function ensureIndexes(db) {
  await db.collection(USERS_COLLECTION).createIndexes([
    {
      key: { email: 1 },
      unique: true,
      name: "users_email_unique",
    },
  ]);

  await db.collection(COMPLAINTS_COLLECTION).createIndexes([
    { key: { createdBy: 1, createdAt: -1 }, name: "complaints_creator_created" },
    { key: { reportedBy: 1, createdAt: -1 }, name: "complaints_legacy_creator_created" },
    { key: { status: 1, createdAt: -1 }, name: "complaints_status_created" },
    { key: { assignedDepartmentId: 1 }, name: "complaints_assigned_department" },
    { key: { category: 1 }, name: "complaints_category" },
  ]);

  await db.collection(DEPARTMENTS_COLLECTION).createIndexes([
    {
      key: { name: 1 },
      unique: true,
      name: "departments_name_unique",
    },
    { key: { isActive: 1 }, name: "departments_is_active" },
  ]);
}

module.exports = { ensureIndexes };
