require("dotenv").config();

const { createApp, MongoClient } = require("./app");
const { ensureIndexes } = require("./config/indexes");

async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI is required");
    process.exit(1);
  }

  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is required");
    process.exit(1);
  }

  const client = new MongoClient(process.env.MONGODB_URI);
  const app = createApp();

  try {
    await client.connect();
    const db = client.db("jansahayak");
    app.locals.db = db;
    app.locals.mongoClient = client;

    await ensureIndexes(db);

    console.log("MongoDB connected successfully!");
    console.log("Database indexes ensured.");

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`JanSahayak server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    await client.close().catch(() => {});
    process.exit(1);
  }
}

startServer();
