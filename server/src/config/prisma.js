const { PrismaClient } = require("@prisma/client");

const globalForPrisma = globalThis;
const prisma = globalForPrisma.__employeePrisma || new PrismaClient();
if (process.env.NODE_ENV !== "production") globalForPrisma.__employeePrisma = prisma;

module.exports = { prisma };
