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

  await db.user.update({
    where: { id: user.id },
    data: { name, avatar },
  });

  revalidatePath("/profile");
  return { success: true };
}

export async function updateThemeAction(theme: string) {
  const user = await requireUser();
  await db.user.update({
    where: { id: user.id },
    data: { theme },
  });
  revalidatePath("/", "layout");
}
