const HttpError = require('../utils/HttpError');

const notFound = (req, res, next) => {
  next(new HttpError(404, 'route_not_found', `No route for ${req.method} ${req.path}`));
};

// One place that turns any error into a consistent JSON shape: { error: { code, message } }.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const known = err instanceof HttpError;
  if (!known) console.error('Unexpected error:', err);
  res.status(known ? err.status : 500).json({
    error: {
      code: known ? err.code : 'internal_error',
      message: known ? err.message : 'Something went wrong on the server.',
    },
  });
};

module.exports = { notFound, errorHandler };
