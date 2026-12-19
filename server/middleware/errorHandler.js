export function errorHandler(err, req, res, next) {
  // A schema rule failed (e.g. name too short)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Invalid _id in the URL
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }

  // Duplicate unique field (e.g. same email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'value';
    return res.status(409).json({ message: `This ${field} is already in use` });
  }

  // Client mistakes from Express itself (broken JSON, body too large)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      message: err.status === 400 ? 'Invalid request body' : err.message,
    });
  }

  console.error(err); // full details stay in the server logs only
  res.status(500).json({ message: 'Server error' });
}