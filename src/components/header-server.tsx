import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Header } from "./header";

export async function HeaderServer() {
  const [user, setting] = await Promise.all([
    getCurrentUser(),
    prisma.storeSetting.findUnique({ where: { key: "storeName" } }),
  ]);
  return (
    <Header
      storeName={setting?.value || "Tu Tienda"}
      user={user ? { name: user.name, email: user.email, role: user.role } : null}
    />
  );
}
