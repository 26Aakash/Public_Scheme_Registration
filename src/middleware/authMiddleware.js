const jwt = require("jsonwebtoken");
const User = require("../models/User");

const clearAuthCookie = (res) => {
  res.clearCookie("token");
};

const optionalAuth = async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      clearAuthCookie(res);
      return next();
    }

    req.user = user;
    res.locals.currentUser = user;
  } catch (error) {
    clearAuthCookie(res);
  }

  next();
};

const requireAuth = (req, res, next) => {
  if (!req.user) {
    req.flash("error", "Please login to continue.");
    return res.redirect("/login");
  }

  next();
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    req.flash("error", "You are not authorized to access that page.");
    return res.redirect("/dashboard");
  }

  next();
};

const redirectIfAuthenticated = (req, res, next) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }

  next();
};

module.exports = {
  optionalAuth,
  requireAuth,
  requireRole,
  redirectIfAuthenticated
};
