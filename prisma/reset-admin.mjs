import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const prisma = new PrismaClient();
const email = "joseusa880315@gmail.com";
const password = "Jg*880315";
const passwordHash = await bcrypt.hash(password, 10);
const user = await prisma.user.upsert({
  where: { email },
  update: { passwordHash, role: "admin", name: "Jose" },
  create: { email, name: "Jose", passwordHash, role: "admin" },
  select: { id: true, email: true, role: true }
});
console.log(user);
const ok = await bcrypt.compare(password, (await prisma.user.findUnique({where:{email}})).passwordHash);
console.log("password_ok", ok);
await prisma.$disconnect();
