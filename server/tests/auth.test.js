process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters-long";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLIENT_URL = "http://localhost:5173";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/employee_management_test";

const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("node:crypto");

const employees = new Map();

const prismaMock = {
  employee: {
    create: vi.fn(async ({ data }) => {
      if ([...employees.values()].some((employee) => employee.email === data.email)) {
        const error = new Error("duplicate");
        error.code = "P2002";
        throw error;
      }
      const employee = { id: randomUUID(), ...data, createdAt: new Date() };
      employees.set(employee.id, employee);
      const { passwordHash, ...profile } = employee;
      return profile;
    }),
    findUnique: vi.fn(async ({ where }) => {
      if (where.id) {
        const employee = employees.get(where.id);
        if (!employee) return null;
        const { passwordHash, ...profile } = employee;
        return profile;
      }
      if (where.email) return [...employees.values()].find((employee) => employee.email === where.email) || null;
    }),
  },
};
const prismaModule = require("../src/config/prisma");
prismaModule.prisma = prismaMock;

const app = require("../src/app");

const validEmployee = {
  firstName: "Alex",
  lastName: "Sharma",
  age: 28,
  gender: "MALE",
  phoneNumber: "9876543210",
  email: "alex@example.com",
  password: "StrongPassword123",
};

beforeEach(() => employees.clear());

describe("health and registration", () => {
  it("returns health status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("registers an employee and excludes the password hash", async () => {
    const response = await request(app).post("/api/auth/register").send(validEmployee);
    expect(response.status).toBe(201);
    expect(response.body.data.employee.email).toBe(validEmployee.email);
    expect(response.body.data.employee.passwordHash).toBeUndefined();
    const employee = [...employees.values()][0];
    expect(await bcrypt.compare(validEmployee.password, employee.passwordHash)).toBe(true);
  });

  it("rejects missing fields and invalid values", async () => {
    for (const values of [
      {},
      { ...validEmployee, age: 17 },
      { ...validEmployee, age: 28.5 },
      { ...validEmployee, gender: "UNKNOWN" },
      { ...validEmployee, phoneNumber: "123" },
      { ...validEmployee, email: "invalid" },
      { ...validEmployee, password: "short" },
    ]) {
      const response = await request(app).post("/api/auth/register").send(values);
      expect(response.status).toBe(400);
    }
  });

  it("rejects case-insensitive duplicate email", async () => {
    await request(app).post("/api/auth/register").send(validEmployee);
    const response = await request(app).post("/api/auth/register").send({
      ...validEmployee,
      email: "ALEX@EXAMPLE.COM",
    });
    expect(response.status).toBe(409);
  });
});

describe("login, profile and logout", () => {
  it("logs in and creates an HttpOnly cookie", async () => {
    await request(app).post("/api/auth/register").send(validEmployee);
    const response = await request(app).post("/api/auth/login").send({
      email: validEmployee.email,
      password: validEmployee.password,
    });
    expect(response.status).toBe(200);
    expect(response.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(response.headers["set-cookie"][0]).toContain("employee_token=");
  });

  it("rejects incorrect and unregistered credentials", async () => {
    await request(app).post("/api/auth/register").send(validEmployee);
    const wrong = await request(app).post("/api/auth/login").send({ email: validEmployee.email, password: "WrongPassword1" });
    const unknown = await request(app).post("/api/auth/login").send({ email: "none@example.com", password: "StrongPassword123" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
  });

  it("returns only the authenticated employee profile", async () => {
    await request(app).post("/api/auth/register").send(validEmployee);
    const login = await request(app).post("/api/auth/login").send({ email: validEmployee.email, password: validEmployee.password });
    const response = await request(app).get("/api/auth/me").set("Cookie", login.headers["set-cookie"]);
    expect(response.status).toBe(200);
    expect(response.body.data.employee.email).toBe(validEmployee.email);
    expect(response.body.data.employee.passwordHash).toBeUndefined();
  });

  it("rejects unauthenticated, invalid and expired JWT access", async () => {
    const unauthorized = await request(app).get("/api/auth/me");
    const invalid = await request(app).get("/api/auth/me").set("Cookie", ["employee_token=invalid"]);
    const expiredToken = jwt.sign({ sub: randomUUID() }, process.env.JWT_SECRET, { expiresIn: -1 });
    const expired = await request(app).get("/api/auth/me").set("Cookie", [`employee_token=${expiredToken}`]);
    expect(unauthorized.status).toBe(401);
    expect(invalid.status).toBe(401);
    expect(expired.status).toBe(401);
  });

  it("clears the authentication cookie", async () => {
    await request(app).post("/api/auth/register").send(validEmployee);
    const login = await request(app).post("/api/auth/login").send({ email: validEmployee.email, password: validEmployee.password });
    const logout = await request(app).post("/api/auth/logout").set("Cookie", login.headers["set-cookie"]);
    expect(logout.status).toBe(200);
    expect(logout.headers["set-cookie"][0]).toContain("employee_token=");
    expect(logout.headers["set-cookie"][0]).toContain("Expires=");
  });
});
