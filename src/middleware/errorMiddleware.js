const notFound = (req, res) => {
  res.status(404).render("errors/404", {
    title: "Page Not Found"
  });
};

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong.";

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).render("errors/500", {
    title: "Something Went Wrong",
    message
  });
};

module.exports = {
  notFound,
  errorHandler
};
