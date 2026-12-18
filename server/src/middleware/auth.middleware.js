const jwt = require("jsonwebtoken");
const { cookieName } = require("../utils/cookies");
const { getProfile } = require("../services/auth.service");

const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies[cookieName];
    if (!token) {
      const error = new Error("Authentication required");
      error.status = 401;
      throw error;
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) throw new Error("Invalid token");
    const employee = await getProfile(payload.sub);
    if (!employee) {
      const error = new Error("Authentication required");
      error.status = 401;
      throw error;
    }
    req.employee = employee;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      error.status = 401;
      error.message = "Authentication required";
    }
    next(error);
  }
};

module.exports = { authenticate };
