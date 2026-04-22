const { body, validationResult } = require("express-validator");
const Application = require("../models/Application");
const Scheme = require("../models/Scheme");
const catchAsync = require("../utils/catchAsync");
const { getPagination, buildPagination } = require("../utils/pagination");
const { renderApplicationPdf } = require("../services/pdfService");

const statusValidators = [
  body("status")
    .isIn(["approved", "rejected", "pending"])
    .withMessage("Choose a valid application status."),
  body("remarks")
    .trim()
    .isLength({ max: 300 })
    .withMessage("Remarks should not exceed 300 characters.")
];

const showApplyForm = catchAsync(async (req, res) => {
  const scheme = await Scheme.findById(req.params.schemeId);

  if (!scheme) {
    const error = new Error("Scheme not found.");
    error.statusCode = 404;
    throw error;
  }

  const existingApplication = await Application.findOne({
    user: req.user._id,
    scheme: scheme._id
  });

  if (existingApplication) {
    req.flash("error", "You have already applied for this scheme.");
    return res.redirect("/my-applications");
  }

  res.render("applications/apply", {
    title: "Apply for Scheme",
    scheme,
    errors: {},
    formData: {}
  });
});

const applyForScheme = catchAsync(async (req, res) => {
  const scheme = await Scheme.findById(req.params.schemeId);

  if (!scheme) {
    const error = new Error("Scheme not found.");
    error.statusCode = 404;
    throw error;
  }

  if (scheme.deadline < new Date()) {
    req.flash("error", "The deadline for this scheme has already passed.");
    return res.redirect("/schemes");
  }

  const existingApplication = await Application.findOne({
    user: req.user._id,
    scheme: scheme._id
  });

  if (existingApplication) {
    req.flash("error", "Duplicate applications are not allowed.");
    return res.redirect("/my-applications");
  }

  const documents = (req.files || []).map((file) => `/uploads/${file.filename}`);

  if (documents.length === 0) {
    return res.status(422).render("applications/apply", {
      title: "Apply for Scheme",
      scheme,
      errors: { documents: "Upload at least one supporting document." },
      formData: req.body
    });
  }

  await Application.create({
    user: req.user._id,
    scheme: scheme._id,
    documents
  });

  req.flash("success", "Application submitted successfully.");
  res.redirect("/my-applications");
});

const myApplications = catchAsync(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query.page, 5);
  const totalItems = await Application.countDocuments({ user: req.user._id });
  const applications = await Application.find({ user: req.user._id })
    .populate("scheme", "title deadline")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  res.render("applications/my-applications", {
    title: "My Applications",
    applications,
    filterStatus: "",
    pagination: buildPagination(totalItems, page, limit)
  });
});

const adminApplications = catchAsync(async (req, res) => {
  const { status = "" } = req.query;
  const { page, limit, skip } = getPagination(req.query.page, 8);
  const filter = status ? { status } : {};
  const [
    totalItems,
    applications,
    schemeCount,
    applicationCount,
    pendingCount,
    schemes
  ] = await Promise.all([
    Application.countDocuments(filter),
    Application.find(filter)
      .populate("user", "name email")
      .populate("scheme", "title")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Scheme.countDocuments(),
    Application.countDocuments(),
    Application.countDocuments({ status: "pending" }),
    Scheme.find().sort({ createdAt: -1 }).limit(8)
  ]);

  res.render("admin/dashboard", {
    title: "Admin Dashboard",
    metrics: {
      schemeCount,
      applicationCount,
      pendingCount
    },
    latestApplications: applications,
    schemes,
    filterStatus: status,
    pagination: buildPagination(totalItems, page, limit)
  });
});

const updateApplicationStatus = catchAsync(async (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    req.flash("error", errors.array()[0].msg);
    return res.redirect("/admin/applications");
  }

  const application = await Application.findById(req.params.id);

  if (!application) {
    const error = new Error("Application not found.");
    error.statusCode = 404;
    throw error;
  }

  application.status = req.body.status;
  application.remarks = req.body.remarks;
  await application.save();

  req.flash("success", "Application status updated.");
  res.redirect("/admin/applications");
});

const downloadApplicationPdf = catchAsync(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate("user", "name email")
    .populate("scheme", "title description");

  if (!application) {
    const error = new Error("Application not found.");
    error.statusCode = 404;
    throw error;
  }

  const isOwner = application.user._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === "admin";

  if (!isOwner && !isAdmin) {
    const error = new Error("You are not allowed to download this PDF.");
    error.statusCode = 403;
    throw error;
  }

  renderApplicationPdf(application, res);
});

module.exports = {
  statusValidators,
  showApplyForm,
  applyForScheme,
  myApplications,
  adminApplications,
  updateApplicationStatus,
  downloadApplicationPdf
};
