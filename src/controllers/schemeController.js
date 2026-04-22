const { body } = require("express-validator");
const Application = require("../models/Application");
const catchAsync = require("../utils/catchAsync");
const { getPagination, buildPagination } = require("../utils/pagination");
const Scheme = require("../models/Scheme");
const { getPaginatedSchemes } = require("../services/schemeService");

const schemeValidators = [
  body("title").trim().notEmpty().withMessage("Scheme title is required."),
  body("description")
    .trim()
    .isLength({ min: 20 })
    .withMessage("Description should be at least 20 characters."),
  body("eligibility")
    .trim()
    .isLength({ min: 10 })
    .withMessage("Eligibility details should be at least 10 characters."),
  body("deadline")
    .isISO8601()
    .withMessage("Provide a valid deadline date.")
    .bail()
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error("Deadline must be a future date.");
      }

      return true;
    })
];

const listSchemes = catchAsync(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search : req.query.q || "";
  const { page, limit } = getPagination(req.query.page, 5);

  const [{ schemes, totalItems }, appliedSchemeIds] = await Promise.all([
    getPaginatedSchemes({ search, page, limit }),
    req.user && req.user.role === "citizen"
      ? Application.find({ user: req.user._id }).distinct("scheme")
      : []
  ]);

  res.render("schemes/index", {
    title: "Available Schemes",
    schemes,
    searchQuery: search.trim(),
    appliedSchemeIds: appliedSchemeIds.map((item) => item.toString()),
    pagination: buildPagination(totalItems, page, limit)
  });
});

const showCreateScheme = (req, res) => {
  res.render("admin/new-scheme", {
    title: "Create Scheme",
    errors: {},
    formData: {}
  });
};

const showEditScheme = catchAsync(async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);

  if (!scheme) {
    const error = new Error("Scheme not found.");
    error.statusCode = 404;
    throw error;
  }

  res.render("admin/edit-scheme", {
    title: "Edit Scheme",
    errors: {},
    formData: scheme
  });
});

const createScheme = catchAsync(async (req, res) => {
  await Scheme.create({
    title: req.body.title,
    description: req.body.description,
    eligibility: req.body.eligibility,
    deadline: req.body.deadline,
    createdBy: req.user._id
  });

  req.flash("success", "Scheme created successfully.");
  res.redirect("/dashboard");
});

const updateScheme = catchAsync(async (req, res) => {
  const scheme = await Scheme.findById(req.params.id);

  if (!scheme) {
    const error = new Error("Scheme not found.");
    error.statusCode = 404;
    throw error;
  }

  scheme.title = req.body.title;
  scheme.description = req.body.description;
  scheme.eligibility = req.body.eligibility;
  scheme.deadline = req.body.deadline;
  await scheme.save();

  req.flash("success", "Scheme updated successfully.");
  res.redirect("/dashboard");
});

const deleteScheme = catchAsync(async (req, res) => {
  const applicationsCount = await Application.countDocuments({ scheme: req.params.id });

  if (applicationsCount > 0) {
    req.flash(
      "error",
      "This scheme has submitted applications and cannot be deleted."
    );
    return res.redirect("/dashboard");
  }

  await Scheme.findByIdAndDelete(req.params.id);
  req.flash("success", "Scheme deleted successfully.");
  res.redirect("/dashboard");
});

module.exports = {
  schemeValidators,
  listSchemes,
  showCreateScheme,
  showEditScheme,
  createScheme,
  updateScheme,
  deleteScheme
};
