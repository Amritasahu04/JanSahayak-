const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

const complaintRoutes = require("./routes/complaintRoutes");

app.get("/", (req, res) => {
  res.json({
    message: "Welcome to JanSahayak API!",
    status: "Server is running",
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await client.db("admin").command({ ping: 1 });

    res.json({
      status: "OK",
      database: "Connected",
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      database: "Unavailable",
    });
  }
});

app.use("/api/complaints", complaintRoutes);

async function startServer() {
  try {
    await client.connect();

    app.locals.db = client.db("jansahayak");

    console.log("MongoDB connected successfully!");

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