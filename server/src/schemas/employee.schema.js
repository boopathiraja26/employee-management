const { z } = require("zod");

const genderSchema = z.enum(["MALE", "FEMALE", "OTHER"], {
  errorMap: () => ({ message: "Gender must be Male, Female or Other" }),
});

const phoneSchema = z.string().trim().refine((value) => {
  const indian = /^[6-9]\d{9}$/;
  const e164 = /^\+[1-9]\d{7,14}$/;
  return indian.test(value) || e164.test(value);
}, "Enter a valid 10-digit Indian number or international number in E.164 format");

const passwordSchema = z.string()
  .min(8, "Password must be at least 8 characters")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must not exceed 72 bytes");

const registerSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(50),
  lastName: z.string().trim().min(1, "Last name is required").max(50),
  age: z.coerce.number().int("Age must be an integer").min(18).max(100),
  gender: genderSchema,
  phoneNumber: phoneSchema,
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  password: passwordSchema,
}).strict();

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(254),
  password: z.string().min(1, "Password is required").max(72),
}).strict();

module.exports = { registerSchema, loginSchema };
