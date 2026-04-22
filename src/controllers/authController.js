const jwt = require("jsonwebtoken");
const { body } = require("express-validator");
const User = require("../models/User");
const catchAsync = require("../utils/catchAsync");

const registerValidators = [
  body("name").trim().notEmpty().withMessage("Full name is required."),
  body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long."),
  body("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match.")
];

const loginValidators = [
  body("email").isEmail().withMessage("Enter a valid email address.").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required.")
];

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "1d"
  });

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
  });
};

const showRegister = (req, res) => {
  res.render("auth/register", {
    title: "Citizen Registration",
    errors: {},
    formData: {}
  });
};

const showLogin = (req, res) => {
  res.render("auth/login", {
    title: "Login",
    errors: {},
    formData: {}
  });
};

const register = catchAsync(async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return res.status(409).render("auth/register", {
      title: "Citizen Registration",
      errors: { email: "An account with this email already exists." },
      formData: req.body
    });
  }

  const user = await User.create({
    name,
    email,
    password,
    role: "citizen"
  });

  const token = signToken(user);
  setAuthCookie(res, token);
  req.flash("success", "Registration completed successfully.");
  res.redirect("/dashboard");
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).render("auth/login", {
      title: "Login",
      errors: { email: "Invalid email or password." },
      formData: { email }
    });
  }

  const token = signToken(user);
  setAuthCookie(res, token);
  req.flash("success", `Welcome back, ${user.name}.`);
  res.redirect("/dashboard");
});

const logout = (req, res) => {
  res.clearCookie("token");
  req.flash("success", "You have been logged out.");
  res.redirect("/login");
};

module.exports = {
  registerValidators,
  loginValidators,
  showRegister,
  showLogin,
  register,
  login,
  logout
};
