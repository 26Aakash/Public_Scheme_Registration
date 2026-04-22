const Application = require("../models/Application");

const getUserApplicationStats = async (userId) => {
  const [total, approved, pending, rejected] = await Promise.all([
    Application.countDocuments({ user: userId }),
    Application.countDocuments({ user: userId, status: "approved" }),
    Application.countDocuments({ user: userId, status: "pending" }),
    Application.countDocuments({ user: userId, status: "rejected" })
  ]);

  return {
    total,
    approved,
    pending,
    rejected
  };
};

module.exports = {
  getUserApplicationStats
};
