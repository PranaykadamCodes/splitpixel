import { db } from "@/lib/db";
import { getUserGroups } from "@/lib/queries";
import { computeGroupBalances } from "@/lib/balances";
import type { Expense, Group } from "@/types";

export async function getDashboardSummary(userId: string) {
  const groups = await getUserGroups(userId);

  let youOwe = 0;
  let youAreOwed = 0;
  let totalExpenses = 0;

  for (const group of groups) {
    const { balances } = await computeGroupBalances(group.id);
    const mine = balances.find((b) => b.userId === userId);
    if (mine) {
      if (mine.net > 0) youAreOwed += mine.net;
      if (mine.net < 0) youOwe += -mine.net;
    }
    
    const sum = await db.expense.aggregate({
      where: { groupId: group.id },
      _sum: { amount: true },
    });
    totalExpenses += sum._sum.amount || 0;
  }

  return {
    groups,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    youOwe: Math.round(youOwe * 100) / 100,
    youAreOwed: Math.round(youAreOwed * 100) / 100,
    activeGroups: groups.length,
  };
}

export async function getRecentExpensesForUser(userId: string, limit = 6) {
  const expenses = await db.expense.findMany({
    where: { group: { members: { some: { userId } } } },
    include: { group: { select: { name: true } } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take: limit,
  });

  return expenses.map(e => ({
    ...e,
    groupName: e.group.name,
  })) as unknown as (Expense & { groupName: string })[];
}
