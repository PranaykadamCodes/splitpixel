"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AVATAR_OPTIONS } from "@/types";

export type ActionState = { error?: string; success?: boolean };

const AVATAR_LIST: readonly string[] = AVATAR_OPTIONS;

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const name = String(formData.get("name") || "").trim();
  const avatar = String(formData.get("avatar") || "🙂");

  if (name.length < 2) {
    return { error: "Name must be at least 2 characters" };
  }
  if (!AVATAR_LIST.includes(avatar)) {
    return { error: "Invalid avatar" };
  }

  db.prepare(`UPDATE User SET name = ?, avatar = ? WHERE id = ?`).run(
    name,
    avatar,
    user.id
  );

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateThemeAction(theme: "dark" | "light") {
  const user = await requireUser();
  db.prepare(`UPDATE User SET theme = ? WHERE id = ?`).run(theme, user.id);
  revalidatePath("/", "layout");
}
