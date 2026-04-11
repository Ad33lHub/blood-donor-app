const errorHandler = (err, req, res, next) => {
  console.error(err);

  let error = { ...err };
  error.message = err.message;
  error.statusCode = err.statusCode;

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    error.message = 'Resource not found';
    error.statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    error.message = 'Duplicate field value entered';
    error.statusCode = 400;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    error.message = Object.values(err.errors).map(val => val.message).join(', ');
    error.statusCode = 400;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    error.message = 'Invalid or expired token';
    error.statusCode = 401;
  }

  if (req.originalUrl.startsWith('/api')) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Server Error'
    });
  }

  res.status(error.statusCode || 500).render('error', {
    message: error.message || 'Server Error',
    error: process.env.NODE_ENV === 'development' ? err : { status: error.statusCode }
  });
};

module.exports = errorHandler;
