"use client";

import { useState } from "react";
import { PixelDialog } from "@/components/ui/pixel-dialog";
import { PixelButton } from "@/components/ui/pixel-button";

export function useConfirm() {
  const [state, setState] = useState<{
    open: boolean;
    message: string;
    onConfirm: () => void;
  }>({ open: false, message: "", onConfirm: () => {} });

  function confirm(message: string, onConfirm: () => void) {
    setState({ open: true, message, onConfirm });
  }

  function close() {
    setState((s) => ({ ...s, open: false }));
  }

  const dialog = (
    <PixelDialog open={state.open} onClose={close} title="Are you sure?">
      <p className="text-[var(--pc-text-muted)] mb-5">{state.message}</p>
      <div className="flex gap-3 justify-end">
        <PixelButton variant="surface" onClick={close}>
          Cancel
        </PixelButton>
        <PixelButton
          variant="red"
          onClick={() => {
            state.onConfirm();
            close();
          }}
        >
          Confirm
        </PixelButton>
      </div>
    </PixelDialog>
  );

  return { confirm, dialog };
}
