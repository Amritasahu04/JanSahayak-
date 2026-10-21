/**
 * Idempotent department seed.
 * Usage (from server/): node scripts/seedDepartments.js
 */
require("dotenv").config();

const { MongoClient } = require("mongodb");
const { DEPARTMENTS_COLLECTION, buildDepartmentDocument } = require("../models/Department");
const { ensureIndexes } = require("../config/indexes");

const SEED_DEPARTMENTS = [
  {
    name: "Roads and Infrastructure",
    description: "Road damage, potholes, and related infrastructure",
    supportedCategories: ["roads"],
  },
  {
    name: "Water Supply",
    description: "Water supply disruptions and quality issues",
    supportedCategories: ["water"],
  },
  {
    name: "Sanitation and Waste Management",
    description: "Garbage collection and public sanitation",
    supportedCategories: ["sanitation"],
  },
  {
    name: "Drainage",
    description: "Drainage blockages and flooding",
    supportedCategories: ["drainage"],
  },
  {
    name: "Street Lighting",
    description: "Streetlight failures and electrical issues",
    supportedCategories: ["streetlights", "electricity"],
  },
];

async function seedDepartments() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is required");
    process.exit(1);
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();
    const db = client.db("jansahayak");
    await ensureIndexes(db);
    const collection = db.collection(DEPARTMENTS_COLLECTION);

    for (const dept of SEED_DEPARTMENTS) {
      const existing = await collection.findOne({ name: dept.name });
      if (existing) {
        console.log(`Skip (exists): ${dept.name}`);
        continue;
      }
      const doc = buildDepartmentDocument(dept);
      await collection.insertOne(doc);
      console.log(`Created: ${dept.name}`);
    }

    console.log("Department seed complete.");
  } finally {
    await client.close();
  }
}

seedDepartments().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
