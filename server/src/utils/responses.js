const success = (res, status, message, data = {}) =>
  res.status(status).json({ success: true, message, data });

const error = (res, status, message, errors = []) =>
  res.status(status).json({ success: false, message, errors });

module.exports = { success, error };
