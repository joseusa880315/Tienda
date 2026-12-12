import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const email = "joseusa880315@gmail.com";
const password = "Jg*880315";
const user = await prisma.user.findUnique({ where: { email } });
console.log(user ? { id: user.id, email: user.email, role: user.role, hasHash: !!user.passwordHash } : null);
if (user) {
  const ok = await bcrypt.compare(password, user.passwordHash);
  console.log("password_ok", ok);
}
await prisma.$disconnect();
