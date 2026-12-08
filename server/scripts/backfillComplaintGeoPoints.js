const { MongoClient } = require("mongodb");
const { COMPLAINTS_COLLECTION } = require("../models/Complaint");
const { complaintPoint } = require("../utils/complaintLocation");

async function backfillComplaintGeoPoints(collection, { apply = false } = {}) {
  const result = { reviewed: 0, eligible: 0, updated: 0, invalid: 0, ambiguousZero: 0 };
  const cursor = collection.find(
    { "location.point": null },
    { projection: { "location.latitude": 1, "location.longitude": 1 } }
  ).batchSize(250);
  let writes = [];

  async function flush() {
    if (!writes.length) return;
    const batch = writes;
    writes = [];
    const { modifiedCount } = await collection.bulkWrite(batch, { ordered: false });
    result.updated += modifiedCount;
  }

  try {
    for await (const row of cursor) {
      result.reviewed += 1;
      const point = complaintPoint(row.location);
      if (!point) {
        result.invalid += 1;
        continue;
      }
      const [longitude, latitude] = point.coordinates;
      if (longitude === 0 && latitude === 0) {
        result.ambiguousZero += 1;
        continue;
      }
      result.eligible += 1;
      if (!apply) continue;
      writes.push({
        updateOne: {
          filter: {
            _id: row._id,
            "location.point": null,
            "location.latitude": row.location.latitude,
            "location.longitude": row.location.longitude,
          },
          update: { $set: { "location.point": point, "location.latitude": latitude, "location.longitude": longitude } },
        },
      });
      if (writes.length === 250) await flush();
    }
    await flush();
    return result;
  } finally {
    await cursor.close();
  }
}

async function main() {
  require("dotenv").config({ quiet: true });
  const args = process.argv.slice(2);
  if (args.length > 1 || (args.length && args[0] !== "--apply")) {
    throw new Error("Usage: node scripts/backfillComplaintGeoPoints.js [--apply]");
  }
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is required");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const collection = client.db("jansahayak").collection(COMPLAINTS_COLLECTION);
    const apply = args[0] === "--apply";
    const result = await backfillComplaintGeoPoints(collection, { apply });
    console.log(JSON.stringify({ mode: apply ? "apply" : "dry-run", ...result }));
  } finally {
    await client.close();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error("Complaint location backfill failed:", error.name);
    process.exitCode = 1;
  });
}

module.exports = { backfillComplaintGeoPoints };
