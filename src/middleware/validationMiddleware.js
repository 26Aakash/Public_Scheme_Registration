const { validationResult } = require("express-validator");

const handleValidationErrors = (viewName, title, buildData) => (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  const extraData = typeof buildData === "function" ? buildData(req) : {};
  const mappedErrors = errors.array().reduce((acc, item) => {
    acc[item.path] = item.msg;
    return acc;
  }, {});

  return res.status(422).render(viewName, {
    title,
    errors: mappedErrors,
    formData: req.body,
    ...extraData
  });
};

module.exports = {
  handleValidationErrors
};
