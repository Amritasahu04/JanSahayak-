const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const departmentRoutes = require("./routes/departmentRoutes");

function createApp() {
  const app = express();

  const clientOrigin = process.env.CLIENT_URL || "http://localhost:5173";

  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    })
  );

  app.use(express.json({ limit: "100kb" }));

  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "Welcome to JanSahayak API!",
      status: "Server is running",
    });
  });

  app.get("/api/health", async (req, res, next) => {
    try {
      const client = req.app.locals.mongoClient;
      if (!client) {
        return res.status(503).json({
          success: false,
          status: "ERROR",
          database: "Unavailable",
        });
      }
      await client.db("admin").command({ ping: 1 });
      res.json({
        success: true,
        status: "OK",
        database: "Connected",
      });
    } catch (error) {
      next(error);
    }
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/complaints", complaintRoutes);
  app.use("/api/departments", departmentRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp, MongoClient };
