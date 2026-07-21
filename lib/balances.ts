import { db } from "@/lib/db";
import type { BalanceEntry, DebtEntry, Expense, ExpenseSplit, Settlement, User } from "@/types";

/**
 * Computes net balance per member for a group:
 *  - Start from expenses: payer is credited the full amount, each
 *    participant (including the payer) is debited their split share.
 *  - Settlements move balance directly from payer to receiver.
 * Positive net = the member is owed money overall.
 * Negative net = the member owes money overall.
 */
export async function computeGroupBalances(groupId: string): Promise<{
  balances: BalanceEntry[];
  debts: DebtEntry[];
}> {
  const members = (await db.user.findMany({
    where: { groupMemberships: { some: { groupId } } },
  })) as unknown as User[];

  const net: Record<string, number> = {};
  for (const m of members) net[m.id] = 0;

  const expenses = await db.expense.findMany({
    where: { groupId },
    include: { splits: true },
  });

  for (const expense of expenses) {
    net[expense.paidBy] = (net[expense.paidBy] ?? 0) + expense.amount;
    for (const split of expense.splits) {
      net[split.userId] = (net[split.userId] ?? 0) - split.amount;
    }
  }

  const settlements = (await db.settlement.findMany({
    where: { groupId },
  })) as unknown as Settlement[];

  for (const s of settlements) {
    // payer already paid receiver back, so payer's debt shrinks (net goes up)
    // and receiver is owed less (net goes down)
    net[s.payerId] = (net[s.payerId] ?? 0) + s.amount;
    net[s.receiverId] = (net[s.receiverId] ?? 0) - s.amount;
  }

  const balances: BalanceEntry[] = members.map((m) => ({
    userId: m.id,
    name: m.name,
    avatar: m.avatar,
    net: Math.round((net[m.id] ?? 0) * 100) / 100,
  }));

  const debts = simplifyDebts(balances);

  return { balances, debts };
}

/**
 * Greedy debt simplification: repeatedly match the biggest creditor with
 * the biggest debtor until everyone nets to (near) zero.
 */
function simplifyDebts(balances: BalanceEntry[]): DebtEntry[] {
  const creditors = balances
    .filter((b) => b.net > 0.01)
    .map((b) => ({ ...b }))
    .sort((a, b) => b.net - a.net);
  const debtors = balances
    .filter((b) => b.net < -0.01)
    .map((b) => ({ ...b, net: -b.net }))
    .sort((a, b) => b.net - a.net);

  const debts: DebtEntry[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.round(Math.min(debtor.net, creditor.net) * 100) / 100;

    if (amount > 0.01) {
      debts.push({
        from: debtor.userId,
        fromName: debtor.name,
        to: creditor.userId,
        toName: creditor.name,
        amount,
      });
    }

    debtor.net -= amount;
    creditor.net -= amount;

    if (debtor.net <= 0.01) i++;
    if (creditor.net <= 0.01) j++;
  }

  return debts;
}
