const AppError = require('../utils/AppError');

function validate(schema, property = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || property,
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, details));
    }

    req[property] = result.data;
    return next();
  };
}

module.exports = validate;
