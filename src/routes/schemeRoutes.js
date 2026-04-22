const express = require("express");
const schemeController = require("../controllers/schemeController");
const {
  requireAuth,
  requireRole
} = require("../middleware/authMiddleware");
const { handleValidationErrors } = require("../middleware/validationMiddleware");

const router = express.Router();

router.post(
  "/schemes",
  requireAuth,
  requireRole("admin"),
  schemeController.schemeValidators,
  handleValidationErrors("admin/new-scheme", "Create Scheme"),
  schemeController.createScheme
);

router.put(
  "/schemes/:id",
  requireAuth,
  requireRole("admin"),
  schemeController.schemeValidators,
  handleValidationErrors("admin/edit-scheme", "Edit Scheme", (req) => ({
    formData: {
      ...req.body,
      _id: req.params.id
    }
  })),
  schemeController.updateScheme
);

router.delete(
  "/schemes/:id",
  requireAuth,
  requireRole("admin"),
  schemeController.deleteScheme
);

module.exports = router;
