const { describe, it, before, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
require("dotenv").config();

const testUri = process.env.TEST_MONGODB_URI;
const describeIf = testUri ? describe : describe.skip;

describeIf("API integration", () => {
  let client;
  let app;
  let db;
  let citizenToken;
  let adminToken;
  let complaintId;
  let departmentId;

  const unique = Date.now();
  const citizenEmail = `citizen_${unique}@example.com`;
  const adminEmail = `admin_${unique}@example.com`;

  before(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "integration-test-secret";
    const { createApp, MongoClient } = require("../app");
    const { ensureIndexes } = require("../config/indexes");

    client = new MongoClient(testUri);
    await client.connect();
    db = client.db("jansahayak_test");
    await db.dropDatabase();
    await ensureIndexes(db);

    app = createApp();
    app.locals.db = db;
    app.locals.mongoClient = client;
  });

  after(async () => {
    if (db) {
      await db.dropDatabase();
    }
    if (client) {
      await client.close();
    }
  });

  it("registers citizen", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Citizen",
        email: citizenEmail,
        password: "password123",
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, "citizen");
    citizenToken = res.body.data.token;
  });

  it("rejects duplicate registration", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Test Citizen",
        email: citizenEmail,
        password: "password123",
      });
    assert.equal(res.status, 409);
  });

  it("creates admin directly in db and logs in", async () => {
    const {
      hashPassword,
      buildUserDocument,
      USERS_COLLECTION,
    } = require("../models/User");
    const { ROLES } = require("../constants/roles");

    const passwordHash = await hashPassword("adminpass123");
    await db.collection(USERS_COLLECTION).insertOne(
      buildUserDocument({
        name: "Test Admin",
        email: adminEmail,
        passwordHash,
        role: ROLES.ADMIN,
      })
    );

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: adminEmail, password: "adminpass123" });

    assert.equal(res.status, 200);
    adminToken = res.body.data.token;
  });

  it("requires auth for complaint submission", async () => {
    const res = await request(app).post("/api/complaints").send({});
    assert.equal(res.status, 401);
  });

  it("submits complaint as citizen", async () => {
    const res = await request(app)
      .post("/api/complaints")
      .set("Authorization", `Bearer ${citizenToken}`)
      .send({
        title: "Broken streetlight on lane 4",
        description: "The streetlight has been off for three nights.",
        category: "streetlights",
        location: {
          area: "Lane 4",
          city: "Test City",
          latitude: 28.61,
          longitude: 77.2,
        },
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.complaint.status, "submitted");
    complaintId = res.body.data.complaint.id;
  });

  it("citizen sees only own complaints", async () => {
    const res = await request(app)
      .get("/api/complaints")
      .set("Authorization", `Bearer ${citizenToken}`);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.total >= 1);
  });

  it("admin creates department", async () => {
    const res = await request(app)
      .post("/api/departments")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: `Street Lighting ${unique}`,
        description: "Lights",
        supportedCategories: ["streetlights"],
      });
    assert.equal(res.status, 201);
    departmentId = res.body.data.department.id;
  });

  it("admin assigns complaint", async () => {
    const res = await request(app)
      .patch(`/api/complaints/${complaintId}/assign`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ departmentId });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.complaint.assignedDepartmentId, departmentId);
  });

  it("admin updates status through valid transitions", async () => {
    let res = await request(app)
      .patch(`/api/complaints/${complaintId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "acknowledged", note: "Seen" });
    assert.equal(res.status, 200);

    res = await request(app)
      .patch(`/api/complaints/${complaintId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "in_progress" });
    assert.equal(res.status, 200);

    res = await request(app)
      .patch(`/api/complaints/${complaintId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "resolved" });
    assert.equal(res.status, 200);
  });

  it("returns complaint history", async () => {
    const res = await request(app)
      .get(`/api/complaints/${complaintId}/history`)
      .set("Authorization", `Bearer ${citizenToken}`);
    assert.equal(res.status, 200);
    assert.ok(res.body.data.history.length >= 2);
  });
});
