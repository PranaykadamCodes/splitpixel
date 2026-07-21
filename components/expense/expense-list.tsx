"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { CATEGORY_EMOJI } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/utils";
import { deleteExpenseAction } from "@/actions/expenses";
import type { Expense } from "@/types";

export function ExpenseList({
  expenses,
  groupId,
  paidByName,
}: {
  expenses: Expense[];
  groupId: string;
  paidByName: Record<string, string>;
}) {
  const { confirm, dialog } = useConfirm();
  const [, startTransition] = useTransition();

  if (expenses.length === 0) {
    return (
      <EmptyState
        emoji="🧾"
        title="No expenses yet"
        description="Add the first expense to start tracking who paid."
      />
    );
  }

  return (
    <div className="space-y-2">
      {expenses.map((e) => (
        <div
          key={e.id}
          className="flex items-center justify-between gap-3 border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)]"
        >
          <Link href={`/expenses/${e.id}`} className="flex items-center gap-3 min-w-0 flex-1">
            <span className="text-xl">{CATEGORY_EMOJI[e.category] ?? "📦"}</span>
            <div className="min-w-0">
              <p className="truncate">{e.title}</p>
              <p className="text-[var(--pc-text-dim)] text-sm truncate">
                Paid by {paidByName[e.paidBy] ?? "someone"} · {formatDate(e.date)}
              </p>
            </div>
          </Link>
          <span className="shrink-0">{formatCurrency(e.amount)}</span>
          <div className="flex items-center gap-1 shrink-0">
            <Link
              href={`/expenses/${e.id}/edit`}
              className="p-1.5 text-[var(--pc-text-muted)] hover:text-[var(--pc-cyan)]"
              aria-label="Edit"
            >
              <Pencil className="w-4 h-4" />
            </Link>
            <button
              onClick={() =>
                confirm(`Delete "${e.title}"? This can't be undone.`, () =>
                  startTransition(() => {
                    deleteExpenseAction(e.id, groupId);
                  })
                )
              }
              className="p-1.5 text-[var(--pc-text-muted)] hover:text-[var(--pc-red)] cursor-pointer"
              aria-label="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
      {dialog}
    </div>
  );
}
