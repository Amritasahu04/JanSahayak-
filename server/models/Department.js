const { COMPLAINT_CATEGORIES } = require("../constants/categories");

const DEPARTMENTS_COLLECTION = "departments";

function normalizeDepartmentName(name) {
  return name.trim();
}

function validateDepartmentInput({
  name,
  description,
  supportedCategories,
  isActive,
}) {
  const errors = [];

  // Validate department name
  if (name !== undefined) {
    if (typeof name !== "string") {
      errors.push({
        field: "name",
        message: "Department name must be a string",
      });
    } else {
      const normalizedName = name.trim();

      if (normalizedName.length < 2) {
        errors.push({
          field: "name",
          message: "Department name must contain at least 2 characters",
        });
      }

      if (normalizedName.length > 100) {
        errors.push({
          field: "name",
          message: "Department name cannot exceed 100 characters",
        });
      }
    }
  }

  // Validate description
  if (description !== undefined) {
    if (typeof description !== "string") {
      errors.push({
        field: "description",
        message: "Description must be a string",
      });
    } else if (description.trim().length > 500) {
      errors.push({
        field: "description",
        message: "Description cannot exceed 500 characters",
      });
    }
  }

  // Validate supported categories
  if (supportedCategories !== undefined) {
    if (
      !Array.isArray(supportedCategories) ||
      supportedCategories.length === 0
    ) {
      errors.push({
        field: "supportedCategories",
        message: "At least one supported category is required",
      });
    } else {
      const invalid = supportedCategories.filter(
        (category) =>
          typeof category !== "string" ||
          !COMPLAINT_CATEGORIES.includes(category)
      );

      if (invalid.length > 0) {
        errors.push({
          field: "supportedCategories",
          message: "One or more categories are invalid",
        });
      }

      if (
        supportedCategories.some(
          (category) => typeof category === "string"
        ) &&
        new Set(supportedCategories).size !== supportedCategories.length
      ) {
        errors.push({
          field: "supportedCategories",
          message: "Duplicate categories are not allowed",
        });
      }
    }
  }

  // Validate active status
  if (isActive !== undefined && typeof isActive !== "boolean") {
    errors.push({
      field: "isActive",
      message: "isActive must be a boolean",
    });
  }

  return errors;
}

function buildDepartmentDocument({
  name,
  description,
  supportedCategories,
}) {
  const now = new Date();

  return {
    name: normalizeDepartmentName(name),
    description: (description || "").trim(),
    supportedCategories,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
}

function isDuplicateKeyError(error) {
  return error && error.code === 11000;
}

module.exports = {
  DEPARTMENTS_COLLECTION,
  normalizeDepartmentName,
  validateDepartmentInput,
  buildDepartmentDocument,
  isDuplicateKeyError,
};