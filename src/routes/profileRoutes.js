const express = require("express");
const profileController = require("../controllers/profileController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.put(
  "/profile",
  requireAuth,
  profileController.profileValidators,
  profileController.updateProfile
);

module.exports = router;
