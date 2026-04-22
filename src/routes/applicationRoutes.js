const express = require("express");
const applicationController = require("../controllers/applicationController");
const { uploadDocuments } = require("../middleware/uploadMiddleware");
const {
  requireAuth,
  requireRole
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/apply/:schemeId",
  requireAuth,
  requireRole("citizen"),
  uploadDocuments,
  applicationController.applyForScheme
);

router.put(
  "/admin/application/:id/status",
  requireAuth,
  requireRole("admin"),
  applicationController.statusValidators,
  applicationController.updateApplicationStatus
);

module.exports = router;
