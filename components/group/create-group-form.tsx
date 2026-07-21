"use client";

import { useActionState, useState } from "react";
import { createGroupAction, type ActionState } from "@/actions/groups";
import { PixelInput, PixelTextarea } from "@/components/ui/pixel-input";
import { SubmitButton } from "@/components/shared/submit-button";
import { GROUP_TYPES } from "@/types";
import { cn } from "@/lib/utils";

const initialState: ActionState = {};

export function CreateGroupForm() {
  const [state, formAction] = useActionState(createGroupAction, initialState);
  const [type, setType] = useState<string>("friends");
  const selected = GROUP_TYPES.find((t) => t.value === type) ?? GROUP_TYPES[1];

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="avatar" value={selected.emoji} />

      <div>
        <label className="block text-[var(--pc-text-muted)] mb-2 text-sm uppercase tracking-wide">
          Group type
        </label>
        <div className="flex flex-wrap gap-2">
          {GROUP_TYPES.map((t) => (
            <button
              type="button"
              key={t.value}
              onClick={() => setType(t.value)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 border-2 pixel-notch-sm text-sm transition-colors cursor-pointer",
                type === t.value
                  ? "bg-[var(--pc-lime)]/15 border-[var(--pc-lime)] text-[var(--pc-lime)]"
                  : "border-[var(--pc-border)] text-[var(--pc-text-muted)] hover:text-[var(--pc-text)]"
              )}
            >
              <span>{t.emoji}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <PixelInput id="name" name="name" label="Group name" placeholder="Goa Trip 2026" required />
      <PixelTextarea
        id="description"
        name="description"
        label="Description (optional)"
        placeholder="Beach house squad, June trip"
        rows={2}
      />
      <PixelInput
        id="memberEmails"
        name="memberEmails"
        label="Invite members by email (optional)"
        placeholder="friend1@example.com, friend2@example.com"
      />
      <p className="text-[var(--pc-text-dim)] text-sm -mt-3">
        Members need a SplitPixel account already. You can add more later.
      </p>

      {state.error && <p className="text-[var(--pc-red)] text-sm">{state.error}</p>}
      <SubmitButton fullWidth pendingText="Creating…">
        Create group
      </SubmitButton>
    </form>
  );
}
