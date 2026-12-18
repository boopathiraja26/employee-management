const router = require("express").Router();
const { rateLimit } = require("express-rate-limit");
const { register, login, me, logout } = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth.middleware");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts", errors: [] },
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", authenticate, me);
router.post("/logout", logout);

module.exports = router;
