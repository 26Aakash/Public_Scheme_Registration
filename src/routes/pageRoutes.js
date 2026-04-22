const express = require("express");
const pageController = require("../controllers/pageController");
const schemeController = require("../controllers/schemeController");
const applicationController = require("../controllers/applicationController");
const profileController = require("../controllers/profileController");
const {
  requireAuth,
  requireRole,
  redirectIfAuthenticated
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", pageController.home);
router.get("/login", redirectIfAuthenticated, require("../controllers/authController").showLogin);
router.get("/register", redirectIfAuthenticated, require("../controllers/authController").showRegister);
router.get("/dashboard", requireAuth, pageController.dashboard);
router.get("/profile", requireAuth, profileController.showProfile);
router.get("/schemes", schemeController.listSchemes);
router.get(
  "/schemes/:schemeId/apply",
  requireAuth,
  requireRole("citizen"),
  applicationController.showApplyForm
);
router.get(
  "/my-applications",
  requireAuth,
  requireRole("citizen"),
  applicationController.myApplications
);
router.get(
  "/applications/:id/pdf",
  requireAuth,
  applicationController.downloadApplicationPdf
);
router.get("/admin/schemes/new", requireAuth, requireRole("admin"), schemeController.showCreateScheme);
router.get(
  "/admin/schemes/:id/edit",
  requireAuth,
  requireRole("admin"),
  schemeController.showEditScheme
);
router.get(
  "/admin/applications",
  requireAuth,
  requireRole("admin"),
  applicationController.adminApplications
);

module.exports = router;
