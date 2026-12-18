const { ZodError } = require("zod");
const { error } = require("../utils/responses");

const notFound = (req, res) => error(res, 404, "Endpoint not found");

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ZodError) {
    const issues = err.issues || err.errors || [];
    return error(res, 400, "Invalid request data", issues.map((item) => ({
      field: item.path.join("."),
      message: item.message,
    })));
  }
  const status = err.status || 500;
  const isPublic = status >= 400 && status < 500;
  return error(
    res,
    status,
    isPublic ? err.message : "An unexpected server error occurred",
    err.errors || []
  );
};

module.exports = { notFound, errorHandler };
