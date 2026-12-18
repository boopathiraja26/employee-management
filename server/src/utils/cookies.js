const cookieName = "employee_token";

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "strict" : "lax",
  path: "/",
  maxAge: 60 * 60 * 1000,
});

const clearCookieOptions = () => {
  const { maxAge, ...options } = cookieOptions();
  return options;
};

module.exports = { cookieName, cookieOptions, clearCookieOptions };
