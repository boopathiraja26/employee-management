const originMiddleware = (req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) return next();
  if (req.get("Sec-Fetch-Site") === "cross-site") {
    const err = new Error("Cross-site request is not allowed");
    err.status = 403;
    return next(err);
  }
  const origin = req.get("origin");
  if (origin) {
    const allowed = (process.env.CLIENT_URL || "").split(",").map((value) => value.trim());
    if (process.env.NODE_ENV !== "test" && allowed[0] && !allowed.includes(origin)) {
      const err = new Error("Origin is not allowed");
      err.status = 403;
      return next(err);
    }
  }
  next();
};

module.exports = { originMiddleware };
