"use client";

import { useActionState, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PixelInput, PixelSelect, PixelTextarea } from "@/components/ui/pixel-input";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { SubmitButton } from "@/components/shared/submit-button";
import { cn, formatCurrency } from "@/lib/utils";
import { EXPENSE_CATEGORIES } from "@/types";
import type { PublicUser, ExpenseSplit } from "@/types";
import {
  createExpenseAction,
  updateExpenseAction,
  type ActionState,
} from "@/actions/expenses";

const initialState: ActionState = {};

export function ExpenseForm({
  groupId,
  members,
  currentUserId,
  mode,
  expense,
  existingSplits,
}: {
  groupId: string;
  members: PublicUser[];
  currentUserId: string;
  mode: "create" | "edit";
  expense?: {
    id: string;
    title: string;
    amount: number;
    category: string;
    notes: string | null;
    date: string;
    paidBy: string;
    recurrence: string;
  };
  existingSplits?: ExpenseSplit[];
}) {
  const router = useRouter();
  const action = mode === "create" ? createExpenseAction : updateExpenseAction;
  const [state, formAction] = useActionState(action, initialState);

  const [amount, setAmount] = useState(expense?.amount?.toString() ?? "");
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? currentUserId);
  const [splitType, setSplitType] = useState<"equal" | "exact">(
    existingSplits && existingSplits.length && existingSplits.some(
      (s, _i, arr) => Math.abs(s.amount - arr[0].amount) > 0.01
    )
      ? "exact"
      : "equal"
  );
  const [participantIds, setParticipantIds] = useState<string[]>(
    existingSplits?.map((s) => s.userId) ?? members.map((m) => m.id)
  );
  const [exactAmounts, setExactAmounts] = useState<Record<string, string>>(
    Object.fromEntries(
      (existingSplits ?? []).map((s) => [s.userId, s.amount.toString()])
    )
  );

  useEffect(() => {
    if (state.success && mode === "create") router.push(`/groups/${groupId}`);
  }, [state.success, mode, router, groupId]);

  const numAmount = parseFloat(amount) || 0;
  const equalShare = participantIds.length ? numAmount / participantIds.length : 0;

  const exactTotal = useMemo(
    () =>
      participantIds.reduce(
        (sum, id) => sum + (parseFloat(exactAmounts[id]) || 0),
        0
      ),
    [participantIds, exactAmounts]
  );

  function toggleParticipant(id: string) {
    setParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="groupId" value={groupId} />
      {expense && <input type="hidden" name="expenseId" value={expense.id} />}
      <input type="hidden" name="splitType" value={splitType} />

      <PixelInput
        id="title"
        name="title"
        label="Title"
        placeholder="Dinner at the beach shack"
        defaultValue={expense?.title}
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <PixelInput
          id="amount"
          name="amount"
          type="number"
          step="0.01"
          min="0.01"
          label="Amount"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <PixelInput
          id="date"
          name="date"
          type="date"
          label="Date"
          defaultValue={expense?.date?.slice(0, 10) ?? new Date().toISOString().slice(0, 10)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <PixelSelect id="category" name="category" label="Category" defaultValue={expense?.category ?? "Food"}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </PixelSelect>
        <PixelSelect
          id="paidBy"
          name="paidBy"
          label="Paid by"
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
        >
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} {m.id === currentUserId ? "(you)" : ""}
            </option>
          ))}
        </PixelSelect>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <PixelSelect
          id="recurrence"
          name="recurrence"
          label="Repeat"
          defaultValue={expense?.recurrence ?? "none"}
        >
          <option value="none">Does not repeat</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </PixelSelect>
      </div>

      <PixelTextarea
        id="notes"
        name="notes"
        label="Notes (optional)"
        defaultValue={expense?.notes ?? ""}
        rows={2}
        placeholder="Split the tab, no dessert"
      />

      <div>
        <label className="block text-[var(--pc-text-muted)] mb-2 text-sm uppercase tracking-wide">
          Split between
        </label>
        <div className="space-y-2">
          {members.map((m) => {
            const checked = participantIds.includes(m.id);
            return (
              <div
                key={m.id}
                className={cn(
                  "flex items-center gap-3 border-2 pixel-notch-sm px-3 py-2.5 transition-colors",
                  checked
                    ? "border-[var(--pc-lime)] bg-[var(--pc-lime)]/10"
                    : "border-[var(--pc-border)] bg-[var(--pc-bg-elevated)]"
                )}
              >
                <input
                  type="checkbox"
                  name="participantIds"
                  value={m.id}
                  checked={checked}
                  onChange={() => toggleParticipant(m.id)}
                  className="w-4 h-4 accent-[var(--pc-lime)]"
                />
                <PixelAvatar name={m.name} emoji={m.avatar} size="sm" />
                <span className="flex-1 min-w-0 truncate">
                  {m.name} {m.id === currentUserId ? "(you)" : ""}
                </span>
                {splitType === "equal" && checked && (
                  <span className="text-[var(--pc-text-dim)] text-sm">
                    {formatCurrency(equalShare)}
                  </span>
                )}
                {splitType === "exact" && checked && (
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    name={`exact_${m.id}`}
                    value={exactAmounts[m.id] ?? ""}
                    onChange={(e) =>
                      setExactAmounts((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    className="w-24 bg-[var(--pc-bg)] border-2 border-[var(--pc-border)] pixel-notch-sm px-2 py-1 text-right"
                    placeholder="0.00"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-[var(--pc-text-muted)] mb-2 text-sm uppercase tracking-wide">
          Split type
        </label>
        <div className="flex gap-2">
          {(["equal", "exact"] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setSplitType(t)}
              className={cn(
                "px-4 py-2 border-2 pixel-notch-sm uppercase text-sm transition-colors cursor-pointer",
                splitType === t
                  ? "bg-[var(--pc-cyan)]/15 border-[var(--pc-cyan)] text-[var(--pc-cyan)]"
                  : "border-[var(--pc-border)] text-[var(--pc-text-muted)]"
              )}
            >
              {t === "equal" ? "Equal split" : "Exact amounts"}
            </button>
          ))}
        </div>
        {splitType === "exact" && (
          <p
            className={cn(
              "text-sm mt-2",
              Math.abs(exactTotal - numAmount) > 0.01 ? "text-[var(--pc-red)]" : "text-[var(--pc-lime)]"
            )}
          >
            Splits total {formatCurrency(exactTotal)} of {formatCurrency(numAmount)}
          </p>
        )}
      </div>

      {state.error && <p className="text-[var(--pc-red)] text-sm">{state.error}</p>}
      <SubmitButton fullWidth pendingText="Saving…">
        {mode === "create" ? "Add expense" : "Save changes"}
      </SubmitButton>
    </form>
  );
}
