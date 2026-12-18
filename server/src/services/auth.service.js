const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Prisma } = require("@prisma/client");
const { prisma } = require("../config/prisma");

const publicEmployee = {
  id: true,
  firstName: true,
  lastName: true,
  age: true,
  gender: true,
  phoneNumber: true,
  email: true,
  createdAt: true,
};

const register = async (input) => {
  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    return await prisma.employee.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        age: input.age,
        gender: input.gender,
        phoneNumber: input.phoneNumber,
        email: input.email.toLowerCase(),
        passwordHash,
      },
      select: publicEmployee,
    });
  } catch (error) {
    if (error.code === "P2002" || (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
      const duplicate = new Error("An employee with this email already exists");
      duplicate.status = 409;
      duplicate.code = "DUPLICATE_EMAIL";
      throw duplicate;
    }
    throw error;
  }
};

const login = async (email, password) => {
  const employee = await prisma.employee.findUnique({ where: { email: email.toLowerCase() } });
  if (!employee || !(await bcrypt.compare(password, employee.passwordHash))) {
    const invalid = new Error("Invalid email or password");
    invalid.status = 401;
    invalid.code = "INVALID_CREDENTIALS";
    throw invalid;
  }
  const token = jwt.sign({ sub: employee.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });
  const { passwordHash, ...profile } = employee;
  return { token, profile };
};

const getProfile = (id) =>
  prisma.employee.findUnique({ where: { id }, select: publicEmployee });

module.exports = { register, login, getProfile, publicEmployee };
