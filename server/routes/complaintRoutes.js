const express = require("express");
const { ObjectId } = require("mongodb");
const { body, validationResult } = require("express-validator");

const { createComplaint } = require("../models/Complaint");

const router = express.Router();

const allowedCategories = [
  "roads",
  "sanitation",
  "water",
  "electricity",
  "drainage",
  "streetlights",
  "other",
];

function validateComplaint(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Invalid complaint data",
      errors: errors.array(),
    });
  }

  next();
}

// Submit a complaint
router.post(
  "/",
  [
    body("title")
      .trim()
      .isLength({ min: 5, max: 120 }),

    body("description")
      .trim()
      .isLength({ min: 10, max: 2000 }),

    body("category")
      .isIn(allowedCategories),

    body("location.area")
      .trim()
      .notEmpty(),

    body("location.city")
      .trim()
      .notEmpty(),

    body("location.latitude")
      .isFloat({ min: -90, max: 90 })
      .toFloat(),

    body("location.longitude")
      .isFloat({ min: -180, max: 180 })
      .toFloat(),

    validateComplaint,
  ],
  async (req, res) => {
    try {
      const db = req.app.locals.db;

      const complaint = createComplaint(req.body);

      const result = await db
        .collection("complaints")
        .insertOne(complaint);

      res.status(201).json({
        message: "Complaint submitted successfully",
        complaint: {
          id: result.insertedId,
          ...complaint,
        },
      });
    } catch (error) {
      console.error("Complaint submission failed:", error.message);

      res.status(500).json({
        message: "Unable to submit complaint",
      });
    }
  }
);

// Get complaints with optional filters
router.get("/", async (req, res) => {
  try {
    const db = req.app.locals.db;

    const filter = {};

    if (req.query.category) {
      if (!allowedCategories.includes(req.query.category)) {
        return res.status(400).json({
          message: "Invalid category",
        });
      }

      filter.category = req.query.category;
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const complaints = await db
      .collection("complaints")
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();

    res.json({
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error("Complaint retrieval failed:", error.message);

    res.status(500).json({
      message: "Unable to retrieve complaints",
    });
  }
});

// Get one complaint by ID
router.get("/:id", async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid complaint ID",
      });
    }

    const db = req.app.locals.db;

    const complaint = await db.collection("complaints").findOne({
      _id: new ObjectId(req.params.id),
    });

    if (!complaint) {
      return res.status(404).json({
        message: "Complaint not found",
      });
    }

    res.json({ complaint });
  } catch (error) {
    console.error("Complaint retrieval failed:", error.message);

    res.status(500).json({
      message: "Unable to retrieve complaint",
    });
  }
});

module.exports = router;