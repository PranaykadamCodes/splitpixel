"use server";

import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  findUserByEmail,
  hashPassword,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validators";

export type ActionState = { error?: string; success?: boolean };

export async function registerAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { name, email, password } = parsed.data;

  if (findUserByEmail(email)) {
    return { error: "An account with this email already exists" };
  }

  const id = nanoid();
  const hashed = await hashPassword(password);

  db.prepare(
    `INSERT INTO User (id, name, email, password, avatar, theme) VALUES (?, ?, ?, ?, ?, 'dark')`
  ).run(id, name, email, hashed, "🙂");

  await createSession(id);
  return { success: true };
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { email, password } = parsed.data;
  const user = findUserByEmail(email);
  if (!user) return { error: "Invalid email or password" };

  const valid = await verifyPassword(password, user.password);
  if (!valid) return { error: "Invalid email or password" };

  await createSession(user.id);
  return { success: true };
}

export async function logoutAction() {
  await destroySession();
}
