"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  clearSessionCookie,
  getCurrentUser,
  hashPassword,
  isAdminEmail,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

export type AuthState = {
  error?: string;
  success?: string;
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function registerAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");

  if (!name || !email || !password || !confirm) {
    return { error: "Completa todos los campos." };
  }
  if (name.length < 2) {
    return { error: "El nombre debe tener al menos 2 caracteres." };
  }
  if (!isValidEmail(email)) {
    return { error: "Ingresa un correo electrónico válido." };
  }
  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." };
  }
  if (password !== confirm) {
    return { error: "Las contraseñas no coinciden." };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "Ya existe una cuenta con este correo." };
  }

  const passwordHash = await hashPassword(password);
  const role = isAdminEmail(email) ? "admin" : "user";
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
    select: { id: true, name: true, email: true, role: true },
  });

  await setSessionCookie({ ...user, role: user.role === "admin" ? "admin" : "user" });
  redirect(user.role === "admin" ? "/admin" : "/cuenta");
}

export async function loginAction(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/cuenta");

  if (!email || !password) {
    return { error: "Ingresa tu correo y contraseña." };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return { error: "Correo o contraseña incorrectos." };
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return { error: "Correo o contraseña incorrectos." };
  }

  // Auto-promote configured admin
  let role: "user" | "admin" = user.role === "admin" ? "admin" : "user";
  if (role !== "admin" && isAdminEmail(user.email)) {
    await prisma.user.update({ where: { id: user.id }, data: { role: "admin" } });
    role = "admin";
  }

  await setSessionCookie({ id: user.id, name: user.name, email: user.email, role });

  const fallback = role === "admin" ? "/admin" : "/cuenta";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : fallback;
  redirect(safeNext);
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/");
}

export async function getSessionUser() {
  return getCurrentUser();
}
