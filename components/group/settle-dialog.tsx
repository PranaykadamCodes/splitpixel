"use client";

import { useActionState, useEffect } from "react";
import { PixelDialog } from "@/components/ui/pixel-dialog";
import { SubmitButton } from "@/components/shared/submit-button";
import { createSettlementAction, type ActionState } from "@/actions/settlements";
import { formatCurrency } from "@/lib/utils";
import type { DebtEntry } from "@/types";

const initialState: ActionState = {};

export function SettleDialog({
  groupId,
  debt,
  onClose,
}: {
  groupId: string;
  debt: DebtEntry | null;
  onClose: () => void;
}) {
  const [state, formAction] = useActionState(createSettlementAction, initialState);

  useEffect(() => {
    if (state.success) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <PixelDialog open={!!debt} onClose={onClose} title="Mark as settled">
      {debt && (
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="groupId" value={groupId} />
          <input type="hidden" name="payerId" value={debt.from} />
          <input type="hidden" name="receiverId" value={debt.to} />
          <input type="hidden" name="amount" value={debt.amount} />
          <p className="text-[var(--pc-text-muted)]">
            Confirm that <strong className="text-[var(--pc-text)]">{debt.fromName}</strong> paid{" "}
            <strong className="text-[var(--pc-text)]">{debt.toName}</strong>{" "}
            <span className="text-[var(--pc-lime)]">{formatCurrency(debt.amount)}</span> outside
            the app. This updates the balance — no real money moves here.
          </p>
          {state.error && <p className="text-[var(--pc-red)] text-sm">{state.error}</p>}
          <SubmitButton fullWidth pendingText="Saving…">
            Confirm settlement
          </SubmitButton>
        </form>
      )}
    </PixelDialog>
  );
}
