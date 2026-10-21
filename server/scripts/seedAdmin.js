/**
 * Provisions the initial administrator account.
 * Usage (from server/): node scripts/seedAdmin.js
 * Requires: MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME (optional)
 */
require("dotenv").config();

const { MongoClient } = require("mongodb");
const {
  USERS_COLLECTION,
  normalizeEmail,
  hashPassword,
  buildUserDocument,
} = require("../models/User");
const { ROLES } = require("../constants/roles");
const { ensureIndexes } = require("../config/indexes");

async function seedAdmin() {
  const { MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;

  if (!MONGODB_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error(
      "Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in .env before running."
    );
    process.exit(1);
  }

  if (ADMIN_PASSWORD.length < 8) {
    console.error("ADMIN_PASSWORD must be at least 8 characters.");
    process.exit(1);
  }

  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db("jansahayak");
    await ensureIndexes(db);

    const email = normalizeEmail(ADMIN_EMAIL);
    const existing = await db.collection(USERS_COLLECTION).findOne({ email });

    if (existing) {
      if (existing.role === ROLES.ADMIN) {
        console.log("Admin account already exists for this email. No changes made.");
        return;
      }
      console.error("Email exists with a non-admin role. Resolve manually.");
      process.exit(1);
    }

    const passwordHash = await hashPassword(ADMIN_PASSWORD);
    const doc = buildUserDocument({
      name: ADMIN_NAME || "Administrator",
      email,
      passwordHash,
      role: ROLES.ADMIN,
    });

    await db.collection(USERS_COLLECTION).insertOne(doc);
    console.log("Administrator account created successfully.");
  } finally {
    await client.close();
  }
}

seedAdmin().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
