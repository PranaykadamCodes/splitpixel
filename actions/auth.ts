"use server";

import { redirect } from "next/navigation";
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

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return { error: "Email already in use" };
  }

  const hashedPassword = await hashPassword(password);
  const id = crypto.randomUUID();

  await db.user.create({
    data: {
      id,
      name,
      email,
      password: hashedPassword,
      avatar: "😁",
      theme: "dark",
    },
  });

  await createSession(id);
  redirect("/dashboard");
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
  const user = await findUserByEmail(email);
  if (!user) return { error: "Invalid email or password" };

  const valid = await verifyPassword(password, user.password);
  if (!valid) return { error: "Invalid email or password" };

  await createSession(user.id);
  return { success: true };
}

export async function logoutAction() {
  await destroySession();
}
