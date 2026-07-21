import { db } from "@/lib/db";
import { getUserGroups } from "@/lib/queries";
import { computeGroupBalances } from "@/lib/balances";
import type { Expense, Group } from "@/types";

export function getDashboardSummary(userId: string) {
  const groups = getUserGroups(userId);

  let youOwe = 0;
  let youAreOwed = 0;
  let totalExpenses = 0;

  for (const group of groups) {
    const { balances } = computeGroupBalances(group.id);
    const mine = balances.find((b) => b.userId === userId);
    if (mine) {
      if (mine.net > 0) youAreOwed += mine.net;
      if (mine.net < 0) youOwe += -mine.net;
    }
    const sum = db
      .prepare("SELECT COALESCE(SUM(amount), 0) as total FROM Expense WHERE groupId = ?")
      .get(group.id) as { total: number };
    totalExpenses += sum.total;
  }

  return {
    groups,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    youOwe: Math.round(youOwe * 100) / 100,
    youAreOwed: Math.round(youAreOwed * 100) / 100,
    activeGroups: groups.length,
  };
}

export function getRecentExpensesForUser(userId: string, limit = 6): (Expense & { groupName: string })[] {
  return db
    .prepare(
      `SELECT Expense.*, "Group".name as groupName FROM Expense
       JOIN "Group" ON "Group".id = Expense.groupId
       JOIN GroupMember ON GroupMember.groupId = "Group".id
       WHERE GroupMember.userId = ?
       GROUP BY Expense.id
       ORDER BY Expense.date DESC, Expense.createdAt DESC
       LIMIT ?`
    )
    .all(userId, limit) as (Expense & { groupName: string })[];
}
