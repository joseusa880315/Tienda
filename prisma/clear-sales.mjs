import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const items = await prisma.orderItem.deleteMany({});
const orders = await prisma.order.deleteMany({});
console.log({ deletedOrders: orders.count, deletedItems: items.count });
await prisma.$disconnect();
