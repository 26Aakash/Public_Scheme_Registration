const getPagination = (pageQuery, limit = 6) => {
  const page = Math.max(parseInt(pageQuery, 10) || 1, 1);
  return {
    page,
    limit,
    skip: (page - 1) * limit
  };
};

const buildPagination = (totalItems, page, limit) => {
  const totalPages = Math.max(Math.ceil(totalItems / limit), 1);
  return {
    totalItems,
    page,
    limit,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages
  };
};

module.exports = {
  getPagination,
  buildPagination
};
