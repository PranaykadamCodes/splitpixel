import { db } from "@/lib/db";
import type { Expense, ExpenseSplit, Group, GroupMember, Settlement, User } from "@/types";

// NOTE: All Prisma queries are async, so callers MUST use await.
// The original SQLite code was synchronous.
// You must ensure that wherever these are called, they are awaited!

export async function getUserGroups(userId: string) {
  return db.group.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
  }) as unknown as Group[];
}

export async function getGroupById(groupId: string) {
  return db.group.findUnique({
    where: { id: groupId },
  }) as unknown as Group | null;
}

export async function getGroupMembers(groupId: string) {
  return db.user.findMany({
    where: { groupMemberships: { some: { groupId } } },
  }) as unknown as User[];
}

export async function isGroupMember(groupId: string, userId: string) {
  const row = await db.groupMember.findUnique({
    where: { groupId_userId: { groupId, userId } },
    select: { id: true }
  });
  return !!row;
}

export async function getExpenseById(expenseId: string) {
  return db.expense.findUnique({
    where: { id: expenseId },
  }) as unknown as Expense | null;
}

export async function getExpenseSplits(expenseId: string) {
  return db.expenseSplit.findMany({
    where: { expenseId },
  }) as unknown as ExpenseSplit[];
}

export async function getGroupExpenses(groupId: string) {
  return db.expense.findMany({
    where: { groupId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  }) as unknown as Expense[];
}

export async function getGroupSettlements(groupId: string) {
  return db.settlement.findMany({
    where: { groupId },
    orderBy: { date: "desc" },
  }) as unknown as Settlement[];
}
