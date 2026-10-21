const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { authenticate, authorizeAdmin } = require("../middleware/authMiddleware");
const departmentController = require("../controllers/departmentController");

const router = express.Router();

router.use(authenticate);

router.get("/", asyncHandler(departmentController.listDepartments));
router.get("/:id", asyncHandler(departmentController.getDepartmentById));
router.post("/", authorizeAdmin, asyncHandler(departmentController.createDepartment));
router.patch("/:id", authorizeAdmin, asyncHandler(departmentController.updateDepartment));

module.exports = router;
