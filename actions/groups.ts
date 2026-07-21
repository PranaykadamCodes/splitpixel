"use server";

import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser, findUserByEmail } from "@/lib/auth";
import { groupSchema } from "@/lib/validators";
import { logActivity } from "@/actions/activity";
import type { User } from "@/types";

export type ActionState = { error?: string; success?: boolean };

export async function createGroupAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();

  const memberEmailsRaw = (formData.get("memberEmails") as string) || "";
  const memberEmails = memberEmailsRaw
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);

  const parsed = groupSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    avatar: formData.get("avatar") || "🎉",
    type: formData.get("type") || "custom",
    memberEmails,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { name, description, avatar, type } = parsed.data;
  const groupId = nanoid();

  db.prepare(
    `INSERT INTO "Group" (id, name, description, avatar, type, createdBy) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(groupId, name, description ?? null, avatar, type, user.id);

  db.prepare(
    `INSERT INTO GroupMember (id, groupId, userId) VALUES (?, ?, ?)`
  ).run(nanoid(), groupId, user.id);

  for (const email of memberEmails) {
    const member = findUserByEmail(email);
    if (member && member.id !== user.id) {
      db.prepare(
        `INSERT OR IGNORE INTO GroupMember (id, groupId, userId) VALUES (?, ?, ?)`
      ).run(nanoid(), groupId, member.id);
    }
  }

  logActivity(groupId, user.id, `${user.name} created the group "${name}"`);

  revalidatePath("/groups");
  redirect(`/groups/${groupId}`);
}

export async function addMemberAction(groupId: string, email: string) {
  const user = await requireUser();
  const member = findUserByEmail(email.trim());
  if (!member) {
    return { error: "No SplitPixel user found with that email yet" };
  }
  db.prepare(
    `INSERT OR IGNORE INTO GroupMember (id, groupId, userId) VALUES (?, ?, ?)`
  ).run(nanoid(), groupId, member.id);

  logActivity(groupId, user.id, `${user.name} added ${member.name} to the group`);
  revalidatePath(`/groups/${groupId}`);
  return { success: true };
}

export async function removeMemberAction(groupId: string, userId: string) {
  const user = await requireUser();
  const member = db.prepare("SELECT * FROM User WHERE id = ?").get(userId) as
    | User
    | undefined;

  db.prepare(`DELETE FROM GroupMember WHERE groupId = ? AND userId = ?`).run(
    groupId,
    userId
  );

  if (member) {
    logActivity(groupId, user.id, `${user.name} removed ${member.name} from the group`);
  }
  revalidatePath(`/groups/${groupId}`);
}

export async function deleteGroupAction(groupId: string) {
  await requireUser();
  db.prepare(`DELETE FROM "Group" WHERE id = ?`).run(groupId);
  revalidatePath("/groups");
  redirect("/groups");
}


