const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const catchAsync = require("../utils/catchAsync");
const { getUserApplicationStats } = require("../services/applicationService");

const profileValidators = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("password")
    .optional({ values: "falsy" })
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
  body("confirmPassword")
    .custom((value, { req }) => {
      if (!req.body.password) {
        return true;
      }

      return value === req.body.password;
    })
    .withMessage("Passwords do not match.")
];

const renderProfilePage = async (req, res, options = {}) => {
  const stats = await getUserApplicationStats(req.user._id);

  return res.render("profile", {
    title: "My Profile",
    stats,
    errors: options.errors || {},
    formData: options.formData || {
      name: req.user.name
    }
  });
};

const showProfile = catchAsync(async (req, res) => {
  await renderProfilePage(req, res);
});

const updateProfile = catchAsync(async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const mappedErrors = errors.array().reduce((acc, item) => {
      acc[item.path] = item.msg;
      return acc;
    }, {});

    res.status(422);
    return renderProfilePage(req, res, {
      errors: mappedErrors,
      formData: req.body
    });
  }

  const user = await User.findById(req.user._id);

  if (!user) {
    const error = new Error("User profile not found.");
    error.statusCode = 404;
    throw error;
  }

  user.name = req.body.name.trim();

  if (req.body.password) {
    user.password = req.body.password;
  }

  await user.save();

  req.flash("success", "Profile updated successfully.");
  res.redirect("/profile");
});

module.exports = {
  profileValidators,
  showProfile,
  updateProfile
};
