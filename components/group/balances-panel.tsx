"use client";

import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { PixelButton } from "@/components/ui/pixel-button";
import { EmptyState } from "@/components/ui/empty-state";
import { formatCurrency } from "@/lib/utils";
import type { BalanceEntry, DebtEntry } from "@/types";
import { useState } from "react";
import { SettleDialog } from "@/components/group/settle-dialog";

export function BalancesPanel({
  groupId,
  balances,
  debts,
  currentUserId,
}: {
  groupId: string;
  balances: BalanceEntry[];
  debts: DebtEntry[];
  currentUserId: string;
}) {
  const [settling, setSettling] = useState<DebtEntry | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-3">MEMBER BALANCES</p>
        <div className="space-y-2">
          {balances.map((b) => (
            <div
              key={b.userId}
              className="flex items-center justify-between border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)]"
            >
              <div className="flex items-center gap-3">
                <PixelAvatar name={b.name} emoji={b.avatar} size="sm" />
                <span>
                  {b.name} {b.userId === currentUserId && <span className="text-[var(--pc-text-dim)]">(you)</span>}
                </span>
              </div>
              <span
                className={
                  b.net > 0.01
                    ? "text-[var(--pc-lime)]"
                    : b.net < -0.01
                    ? "text-[var(--pc-red)]"
                    : "text-[var(--pc-text-dim)]"
                }
              >
                {b.net > 0.01
                  ? `is owed ${formatCurrency(b.net)}`
                  : b.net < -0.01
                  ? `owes ${formatCurrency(-b.net)}`
                  : "settled"}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="font-display text-[10px] text-[var(--pc-pink)] mb-3">WHO OWES WHO</p>
        {debts.length === 0 ? (
          <EmptyState emoji="✅" title="All settled up" description="No outstanding debts in this group." />
        ) : (
          <div className="space-y-2">
            {debts.map((d, i) => (
              <div
                key={i}
                className="flex items-center justify-between border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)] gap-3"
              >
                <span className="min-w-0 truncate">
                  <strong>{d.fromName}</strong> owes <strong>{d.toName}</strong>{" "}
                  <span className="text-[var(--pc-amber)]">{formatCurrency(d.amount)}</span>
                </span>
                <PixelButton size="sm" variant="lime" onClick={() => setSettling(d)}>
                  Mark settled
                </PixelButton>
              </div>
            ))}
          </div>
        )}
      </div>

      <SettleDialog
        groupId={groupId}
        debt={settling}
        onClose={() => setSettling(null)}
      />
    </div>
  );
}
