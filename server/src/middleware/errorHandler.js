function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      message: 'Validation failed',
      errors: err.issues
    });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Internal server error'
  });
}

module.exports = errorHandler;