import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const email = "joseusa880315@gmail.com";
const r = await prisma.user.updateMany({ where: { email }, data: { role: "admin" } });
console.log("updated", r.count);
await prisma.$disconnect();
