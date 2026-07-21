"use server";

import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { expenseSchema } from "@/lib/validators";
import { logActivity } from "@/actions/activity";
import type { Expense } from "@/types";

export type ActionState = { error?: string; success?: boolean };

function parseExpenseForm(formData: FormData) {
  const participantIds = formData.getAll("participantIds").map(String);
  const splitType = String(formData.get("splitType") || "equal") as
    | "equal"
    | "exact";

  let exactSplits: { userId: string; amount: number }[] | undefined;
  if (splitType === "exact") {
    exactSplits = participantIds.map((userId) => ({
      userId,
      amount: Number(formData.get(`exact_${userId}`) || 0),
    }));
  }

  return expenseSchema.safeParse({
    groupId: formData.get("groupId"),
    title: formData.get("title"),
    amount: Number(formData.get("amount")),
    category: formData.get("category"),
    notes: formData.get("notes") || undefined,
    date: formData.get("date"),
    paidBy: formData.get("paidBy"),
    recurrence: formData.get("recurrence") || "none",
    splitType,
    participantIds,
    exactSplits,
  });
}

function buildSplits(
  amount: number,
  splitType: "equal" | "exact",
  participantIds: string[],
  exactSplits?: { userId: string; amount: number }[]
) {
  if (splitType === "equal") {
    const share = Math.round((amount / participantIds.length) * 100) / 100;
    const splits = participantIds.map((userId) => ({ userId, amount: share }));
    // fix rounding drift on the last participant
    const total = splits.reduce((s, x) => s + x.amount, 0);
    const drift = Math.round((amount - total) * 100) / 100;
    if (drift !== 0) splits[splits.length - 1].amount += drift;
    return splits;
  }
  return exactSplits ?? [];
}

export async function createExpenseAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = parseExpenseForm(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const {
    groupId,
    title,
    amount,
    category,
    notes,
    date,
    paidBy,
    recurrence,
    splitType,
    participantIds,
    exactSplits,
  } = parsed.data;

  if (splitType === "exact") {
    const total = exactSplits?.reduce((s, x) => s + x.amount, 0) ?? 0;
    if (Math.abs(total - amount) > 0.01) {
      return { error: `Exact splits must add up to ${amount.toFixed(2)}` };
    }
  }

  const expenseId = nanoid();
  const splits = buildSplits(amount, splitType, participantIds, exactSplits);

  await db.$transaction(async (tx) => {
    await tx.expense.create({
      data: {
        id: expenseId,
        groupId,
        title,
        amount,
        category,
        notes: notes ?? null,
        date: new Date(date),
        paidBy,
        recurrence,
      },
    });

    for (const split of splits) {
      await tx.expenseSplit.create({
        data: {
          id: nanoid(),
          expenseId,
          userId: split.userId,
          amount: split.amount,
        },
      });
    }
  });

  await logActivity(groupId, user.id, `${user.name} added "${title}"`);
  revalidatePath(`/groups/${groupId}`);
  redirect(`/groups/${groupId}`);
}

export async function updateExpenseAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();
  const expenseId = String(formData.get("expenseId"));
  const parsed = parseExpenseForm(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const {
    groupId,
    title,
    amount,
    category,
    notes,
    date,
    paidBy,
    recurrence,
    splitType,
    participantIds,
    exactSplits,
  } = parsed.data;

  if (splitType === "exact") {
    const total = exactSplits?.reduce((s, x) => s + x.amount, 0) ?? 0;
    if (Math.abs(total - amount) > 0.01) {
      return { error: `Exact splits must add up to ${amount.toFixed(2)}` };
    }
  }

  const splits = buildSplits(amount, splitType, participantIds, exactSplits);

  await db.$transaction(async (tx) => {
    await tx.expense.update({
      where: { id: expenseId },
      data: {
        title,
        amount,
        category,
        notes: notes ?? null,
        date: new Date(date),
        paidBy,
        recurrence,
      },
    });

    await tx.expenseSplit.deleteMany({ where: { expenseId } });

    for (const split of splits) {
      await tx.expenseSplit.create({
        data: {
          id: nanoid(),
          expenseId,
          userId: split.userId,
          amount: split.amount,
        },
      });
    }
  });

  await logActivity(groupId, user.id, `${user.name} edited "${title}"`);
  revalidatePath(`/groups/${groupId}`);
  redirect(`/groups/${groupId}`);
}

export async function deleteExpenseAction(expenseId: string, groupId: string) {
  const user = await requireUser();
  const expense = await db.expense.findUnique({ where: { id: expenseId } });
  
  if (expense) {
    await db.expense.delete({ where: { id: expenseId } });
    await logActivity(groupId, user.id, `${user.name} deleted "${expense.title}"`);
  }

  revalidatePath(`/groups/${groupId}`);
  redirect(`/groups/${groupId}`);
}
