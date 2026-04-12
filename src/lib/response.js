// Standard API response format used across all routes

function success(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function error(res, message, errors = [], statusCode = 400) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

function notFound(res, message = 'Not found') {
  return res.status(404).json({
    success: false,
    message,
    errors: [],
  });
}

function serverError(res, message = 'Internal server error') {
  return res.status(500).json({
    success: false,
    message,
    errors: [],
  });
}

function methodNotAllowed(res) {
  return res.status(405).json({
    success: false,
    message: 'Method not allowed',
    errors: [],
  });
}



module.exports = { success, error, notFound, serverError, methodNotAllowed };