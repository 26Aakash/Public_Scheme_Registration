const express = require("express");
const authController = require("../controllers/authController");
const {
  redirectIfAuthenticated
} = require("../middleware/authMiddleware");
const { handleValidationErrors } = require("../middleware/validationMiddleware");

const router = express.Router();

router.post(
  "/register",
  redirectIfAuthenticated,
  authController.registerValidators,
  handleValidationErrors("auth/register", "Citizen Registration"),
  authController.register
);

router.post(
  "/login",
  redirectIfAuthenticated,
  authController.loginValidators,
  handleValidationErrors("auth/login", "Login"),
  authController.login
);

router.get("/logout", authController.logout);

module.exports = router;
