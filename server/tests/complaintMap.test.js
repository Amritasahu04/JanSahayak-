const assert = require("node:assert/strict");
const { after, afterEach, before, describe, it } = require("node:test");
const { ObjectId } = require("mongodb");
const request = require("supertest");
const { createApp } = require("../app");
const { signAccessToken } = require("../middleware/authMiddleware");
const { backfillComplaintGeoPoints } = require("../scripts/backfillComplaintGeoPoints");

describe("Map API with an isolated collection double", () => {
  const admin = new ObjectId();
  const citizen = new ObjectId();
  const complaintId = new ObjectId();
  const originalSecret = process.env.JWT_SECRET;
  const app = createApp();
  const query = { south: 20, north: 21, west: 85, east: 86, zoom: 13 };
  const location = { latitude: 20.2961, longitude: 85.8245, area: "Ward 1", city: "Bhubaneswar" };
  let response;
  let aggregation;
  let inserted;

  before(() => {
    process.env.JWT_SECRET = "isolated-map-test-key";
    const users = {
      async findOne({ _id }) {
        return { _id, role: _id.equals(admin) ? "admin" : "citizen", isActive: true };
      },
    };
    app.locals.db = { collection(name) {
      if (name === "users") return users;
      assert.equal(name, "complaints");
      return {
        async insertOne(doc) {
          inserted = doc;
          return { insertedId: complaintId };
        },
        aggregate(pipeline, options) {
          aggregation = { pipeline, options };
          return { async toArray() { return [response]; } };
        },
      };
    } };
  });

  after(() => {
    if (originalSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalSecret;
  });

  afterEach(() => {
    aggregation = undefined;
    inserted = undefined;
  });

  function mapRequest(user, params = query) {
    const call = request(app).get("/api/complaints/map").query(params);
    return user ? call.set("Authorization", `Bearer ${signAccessToken(user)}`) : call;
  }

  function submit(location) {
    return request(app).post("/api/complaints")
      .set("Authorization", `Bearer ${signAccessToken(citizen)}`)
      .send({
        title: "Broken light near Ward 1",
        description: "The light has been out for days.",
        category: "streetlights",
        location,
      });
  }

  it("keeps coordinate order and rejects absent, blank or invalid pins", async () => {
    assert.equal((await submit({ area: "Ward 1", city: "Bhubaneswar" })).status, 400);
    for (const latitude of [null, "", false, [20], 91]) {
      assert.equal((await submit({ ...location, latitude })).status, 400);
    }
    assert.equal(inserted, undefined);

    const accepted = await submit(location);
    assert.equal(accepted.status, 201);
    assert.deepEqual(inserted.location.point, { type: "Point", coordinates: [85.8245, 20.2961] });
    assert.deepEqual(accepted.body.data.complaint.location, location);
    assert.equal((await submit({ ...location, latitude: 0, longitude: 0 })).status, 201);
  });

  it("guards the map scope and rejects invalid viewport input", async () => {
    assert.equal((await mapRequest()).status, 401);
    assert.equal((await mapRequest(citizen)).status, 403);
    assert.equal((await mapRequest(admin, { ...query, north: 19 })).status, 400);
    assert.equal(aggregation, undefined);
  });

  it("sends normalized markers and uses bounded viewport and status filters", async () => {
    response = {
      summary: [{ total: 1, active: 1, resolved: 0, areas: 1 }],
      points: [{ id: complaintId.toString(), status: "reported", location }],
      areas: [],
      cells: [],
    };
    const res = await mapRequest(admin, { ...query, status: "submitted", category: "roads" });
    assert.equal(res.status, 200);
    assert.equal(res.headers["cache-control"], "private, no-store");
    assert.equal(res.body.data.mode, "points");
    assert.equal(res.body.data.points[0].status, "submitted");
    assert.deepEqual(aggregation.pipeline[0].$match["location.longitude"], { $gte: 85, $lte: 86 });
    assert.deepEqual(aggregation.pipeline[0].$match.status, { $in: ["submitted", "reported"] });
    assert.equal(aggregation.pipeline[0].$match.category, "roads");
    assert.equal(aggregation.pipeline[2].$facet.points[1].$limit, 500);
    assert.equal(aggregation.options.maxTimeMS, 5000);
  });

  it("returns all aggregate counts when the point budget is exceeded", async () => {
    const cells = [{ id: "1-1", count: 1205, latitude: 20.3, longitude: 85.8 }];
    response = {
      summary: [{ total: 1205, active: 1205, resolved: 0, areas: 1 }],
      points: [{ id: complaintId.toString(), location }],
      cells,
      areas: [],
    };
    const res = await mapRequest(admin);
    assert.equal(res.status, 200);
    assert.equal(res.body.data.mode, "cells");
    assert.deepEqual(res.body.data.points, []);
    assert.deepEqual(res.body.data.cells, cells);
    assert.equal(res.body.data.summary.total, 1205);

    const lowZoom = await mapRequest(admin, { ...query, zoom: 4, west: 179, east: -179 });
    assert.equal(lowZoom.status, 200);
    assert.equal(aggregation.pipeline[2].$facet.points, undefined);
    assert.equal(aggregation.pipeline[0].$match.$and[0].$or.length, 2);
  });
});

it("backfill previews changes, skips ambiguous locations, and applies guarded coordinate updates", async () => {
  const valid = {
    _id: new ObjectId(),
    location: { latitude: "20.2961", longitude: 85.8245 },
  };
  const records = [valid, { location: {} }, { location: { latitude: 0, longitude: 0 } }];
  const batches = [];
  const collection = {
    find() {
      return {
        batchSize() { return this; },
        async *[Symbol.asyncIterator]() { yield* records; },
        async close() {},
      };
    },
    async bulkWrite(writes) {
      batches.push(writes);
      return { modifiedCount: writes.length };
    },
  };

  assert.deepEqual(await backfillComplaintGeoPoints(collection), {
    reviewed: 3, eligible: 1, updated: 0, invalid: 1, ambiguousZero: 1,
  });
  assert.deepEqual(batches, []);
  assert.equal((await backfillComplaintGeoPoints(collection, { apply: true })).updated, 1);
  const { filter, update } = batches[0][0].updateOne;
  assert.equal(filter["location.point"], null);
  assert.equal(filter["location.latitude"], "20.2961");
  assert.deepEqual(update.$set["location.point"].coordinates, [85.8245, 20.2961]);
});
