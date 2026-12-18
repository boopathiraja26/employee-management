const app = require("./app");
const { prisma } = require("./config/prisma");

const port = Number(process.env.PORT) || 5000;
const server = app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
