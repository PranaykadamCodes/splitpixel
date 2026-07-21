import { db } from "@/lib/db";
import type { Activity } from "@/types";

export async function logActivity(
  groupId: string,
  userId: string,
  message: string
) {
  await db.activity.create({
    data: {
      id: crypto.randomUUID(),
      groupId,
      userId,
      message,
    },
  });
}

export async function getGroupActivity(groupId: string, limit = 20) {
  return db.activity.findMany({
    where: { groupId },
    orderBy: { createdAt: "desc" },
    take: limit,
  }) as unknown as Activity[];
}

export async function getUserActivity(userId: string, limit = 20) {
  return db.activity.findMany({
    where: { group: { members: { some: { userId } } } },
    orderBy: { createdAt: "desc" },
    take: limit,
  }) as unknown as Activity[];
}
