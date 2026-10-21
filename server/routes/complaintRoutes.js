const express = require("express");
const { body, param } = require("express-validator");
const asyncHandler = require("../utils/asyncHandler");
const validateRequest = require("../middleware/validateRequest");
const { authenticate, authorizeAdmin } = require("../middleware/authMiddleware");
const { COMPLAINT_CATEGORIES } = require("../constants/categories");
const { COMPLAINT_STATUSES } = require("../constants/complaintStatuses");
const complaintController = require("../controllers/complaintController");

const router = express.Router();

router.use(authenticate);

const createComplaintValidators = [
  body("title").trim().isLength({ min: 5, max: 120 }),
  body("description").trim().isLength({ min: 10, max: 2000 }),
  body("category").isIn(COMPLAINT_CATEGORIES),
  body("location.area").trim().notEmpty(),
  body("location.city").trim().notEmpty(),
  body("location.latitude").isFloat({ min: -90, max: 90 }).toFloat(),
  body("location.longitude").isFloat({ min: -180, max: 180 }).toFloat(),
  validateRequest,
];

router.post(
  "/",
  createComplaintValidators,
  asyncHandler(complaintController.submitComplaint)
);

router.get("/", asyncHandler(complaintController.listComplaints));

router.patch(
  "/:id/assign",
  authorizeAdmin,
  [
    param("id").isMongoId(),
    body("departmentId").isMongoId(),
    validateRequest,
  ],
  asyncHandler(complaintController.assignComplaint)
);

router.patch(
  "/:id/status",
  authorizeAdmin,
  [
    param("id").isMongoId(),
    body("status").isIn(COMPLAINT_STATUSES),
    body("note").optional().isString().isLength({ max: 500 }),
    validateRequest,
  ],
  asyncHandler(complaintController.updateComplaintStatus)
);

router.get(
  "/:id/history",
  [param("id").isMongoId(), validateRequest],
  asyncHandler(complaintController.getComplaintHistory)
);

router.get(
  "/:id",
  [param("id").isMongoId(), validateRequest],
  asyncHandler(complaintController.getComplaintById)
);

module.exports = router;
