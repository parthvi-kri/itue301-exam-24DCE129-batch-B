// Four arguments tell Express this is an error handler
export default function errorHandler(err, req, res, next) {
  const send = (status, message, errors) => res.status(status).json({ success: false, message, errors });

  // Database errors become clean JSON. The raw Mongoose error is never sent.
  if (err.name === 'ValidationError') {
    return send(400, 'Validation failed', Object.values(err.errors).map((e) => e.message));
  }
  if (err.code === 11000) return send(409, `${Object.keys(err.keyValue || {})[0] || 'Value'} already exists`);
  if (err.name === 'CastError') return send(400, `Invalid ${err.path}`);

  if (err.status && err.status < 500) return send(err.status, err.message);
  console.error(err.message);
  send(500, 'Something went wrong');
}
