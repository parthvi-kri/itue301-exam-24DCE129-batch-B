// Four arguments tell Express this is an error handler
export default function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status === 500) console.error(err.message);
  res.status(status).json({ success: false, message: status === 500 ? 'Something went wrong' : err.message });
}
