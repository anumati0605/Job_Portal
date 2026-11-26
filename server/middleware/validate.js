const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

// Turns express-validator results into a 400 error with per-field messages
module.exports = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  next(new ApiError(400, 'Validation failed', result.array().map((e) => ({ field: e.path, message: e.msg }))));
};
