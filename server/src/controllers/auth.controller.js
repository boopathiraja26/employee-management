const { registerSchema, loginSchema } = require("../schemas/employee.schema");
const authService = require("../services/auth.service");
const { success } = require("../utils/responses");
const { cookieName, cookieOptions, clearCookieOptions } = require("../utils/cookies");

const register = async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const employee = await authService.register(input);
    return success(res, 201, "Registration successful", { employee });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const input = loginSchema.parse(req.body);
    const { token, profile } = await authService.login(input.email, input.password);
    res.cookie(cookieName, token, cookieOptions());
    return success(res, 200, "Login successful", { employee: profile });
  } catch (err) {
    next(err);
  }
};

const me = (req, res) =>
  success(res, 200, "Profile retrieved", { employee: req.employee });

const logout = (req, res) => {
  res.clearCookie(cookieName, clearCookieOptions());
  return success(res, 200, "Logout successful");
};

module.exports = { register, login, me, logout };
