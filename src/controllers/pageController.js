const Scheme = require("../models/Scheme");
const Application = require("../models/Application");
const catchAsync = require("../utils/catchAsync");
const { getUserApplicationStats } = require("../services/applicationService");

const home = catchAsync(async (req, res) => {
  const [schemeCount, applicationCount, recentSchemes] = await Promise.all([
    Scheme.countDocuments(),
    Application.countDocuments(),
    Scheme.find().sort({ createdAt: -1 }).limit(3)
  ]);

  res.render("home", {
    title: "Public Scheme Registration System",
    stats: {
      schemeCount,
      applicationCount
    },
    recentSchemes
  });
});

const dashboard = catchAsync(async (req, res) => {
  if (req.user.role === "admin") {
    const [schemeCount, applicationCount, pendingCount, latestApplications, schemes] =
      await Promise.all([
        Scheme.countDocuments(),
        Application.countDocuments(),
        Application.countDocuments({ status: "pending" }),
        Application.find()
          .populate("user", "name email")
          .populate("scheme", "title")
          .sort({ createdAt: -1 })
          .limit(5),
        Scheme.find().sort({ createdAt: -1 }).limit(8)
      ]);

    return res.render("admin/dashboard", {
      title: "Admin Dashboard",
      metrics: {
        schemeCount,
        applicationCount,
        pendingCount
      },
      latestApplications,
      schemes,
      filterStatus: "",
      pagination: null
    });
  }

  const [schemeCount, applicationStats, activeSchemes] = await Promise.all([
    Scheme.countDocuments({
      deadline: { $gte: new Date() }
    }),
    getUserApplicationStats(req.user._id),
    Scheme.find({ deadline: { $gte: new Date() } }).sort({ deadline: 1 }).limit(4)
  ]);

  res.render("dashboard", {
    title: "Citizen Dashboard",
    metrics: {
      schemeCount,
      myApplicationCount: applicationStats.total,
      approvedCount: applicationStats.approved
    },
    activeSchemes
  });
});

module.exports = {
  home,
  dashboard
};
