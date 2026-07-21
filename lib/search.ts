import { db } from "@/lib/db";
import type { Expense, Group, User } from "@/types";

export async function searchGroups(userId: string, q: string) {
  return db.group.findMany({
    where: {
      members: { some: { userId } },
      name: { contains: q },
    },
    orderBy: { createdAt: "desc" },
  }) as unknown as Group[];
}

export async function searchExpenses(userId: string, q: string) {
  const expenses = await db.expense.findMany({
    where: {
      group: { members: { some: { userId } } },
      title: { contains: q },
    },
    include: { group: { select: { name: true } } },
    orderBy: { date: "desc" },
  });
  
  return expenses.map((e) => ({
    ...e,
    groupName: e.group.name,
  })) as unknown as (Expense & { groupName: string })[];
}

export async function searchMembers(userId: string, q: string) {
  return db.user.findMany({
    where: {
      AND: [
        { groupMemberships: { some: { group: { members: { some: { userId } } } } } },
        { id: { not: userId } },
        {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
          ],
        },
      ],
    },
  }) as unknown as User[];
}
