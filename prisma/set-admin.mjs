import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const email = "joseusa880315@gmail.com";
const password = "Jg*880315";
const passwordHash = await bcrypt.hash(password, 10);
const existing = await prisma.user.findUnique({ where: { email } });
if (existing) {
  await prisma.user.update({ where: { email }, data: { passwordHash, role: "admin", name: existing.name || "Admin" } });
  console.log("updated");
} else {
  await prisma.user.create({ data: { email, name: "Admin", passwordHash, role: "admin" } });
  console.log("created");
}
await prisma.$disconnect();
