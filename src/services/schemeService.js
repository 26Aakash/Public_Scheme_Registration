const Scheme = require("../models/Scheme");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildSchemeSearchFilter = (search) => {
  const searchQuery = (search || "").trim();

  if (!searchQuery) {
    return {};
  }

  const safeQuery = escapeRegex(searchQuery);

  return {
    $or: [
      { title: { $regex: safeQuery, $options: "i" } },
      { description: { $regex: safeQuery, $options: "i" } }
    ]
  };
};

const getPaginatedSchemes = async ({ search, page, limit }) => {
  const filter = buildSchemeSearchFilter(search);
  const skip = (page - 1) * limit;

  const [schemes, totalItems] = await Promise.all([
    Scheme.find(filter).sort({ deadline: 1 }).skip(skip).limit(limit),
    Scheme.countDocuments(filter)
  ]);

  return {
    schemes,
    totalItems,
    filter
  };
};

module.exports = {
  buildSchemeSearchFilter,
  getPaginatedSchemes
};
