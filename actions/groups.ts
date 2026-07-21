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

  const { name, description, avatar: emoji, type, memberEmails: validEmails } = parsed.data;
  const id = crypto.randomUUID();

  await db.$transaction(async (tx) => {
    await tx.group.create({
      data: {
        id,
        name,
        description,
        avatar: emoji,
        type,
        createdBy: user.id,
      },
    });

    await tx.groupMember.create({
      data: {
        id: crypto.randomUUID(),
        groupId: id,
        userId: user.id,
      },
    });

    for (const email of validEmails) {
      const member = await findUserByEmail(email);
      if (member) {
        await tx.groupMember.create({
          data: {
            id: crypto.randomUUID(),
            groupId: id,
            userId: member.id,
          },
        });
      }
    }
  });

  redirect(`/groups/${id}`);
}

export async function addMemberAction(
  groupId: string,
  email: string
): Promise<ActionState> {
  const user = await requireUser();

  const member = await findUserByEmail(email.trim());
  if (!member) return { error: "User not found. They must sign up first." };

  await db.groupMember.create({
    data: {
      id: crypto.randomUUID(),
      groupId,
      userId: member.id,
    },
  });

  await logActivity(groupId, user.id, `added ${member.name}`);

  revalidatePath(`/groups/${groupId}`);
  return { success: true };
}

export async function removeMemberAction(groupId: string, userId: string) {
  const user = await requireUser();
  const member = await db.user.findUnique({ where: { id: userId } });

  await db.groupMember.delete({
    where: { groupId_userId: { groupId, userId } },
  });

  if (member) {
    await logActivity(groupId, user.id, `removed ${member.name}`);
  }

  revalidatePath(`/groups/${groupId}`);
}

export async function deleteGroupAction(groupId: string) {
  await requireUser();
  await db.group.delete({ where: { id: groupId } });
  redirect("/groups");
}
