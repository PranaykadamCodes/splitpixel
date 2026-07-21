"use client";

import { useActionState } from "react";
import { updateProfileAction, type ActionState } from "@/actions/profile";
import { PixelInput } from "@/components/ui/pixel-input";
import { SubmitButton } from "@/components/shared/submit-button";
import { cn } from "@/lib/utils";
import { useState } from "react";
import type { PublicUser } from "@/types";
import { AVATAR_OPTIONS } from "@/types";

const initialState: ActionState = {};

export function ProfileForm({ user }: { user: PublicUser }) {
  const [state, formAction] = useActionState(updateProfileAction, initialState);
  const [avatar, setAvatar] = useState(user.avatar ?? "🙂");

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="avatar" value={avatar} />

      <div>
        <label className="block text-[var(--pc-text-muted)] mb-2 text-sm uppercase tracking-wide">
          Avatar
        </label>
        <div className="flex flex-wrap gap-2">
          {AVATAR_OPTIONS.map((emoji) => (
            <button
              type="button"
              key={emoji}
              onClick={() => setAvatar(emoji)}
              className={cn(
                "w-11 h-11 flex items-center justify-center text-xl border-2 pixel-notch-sm transition-colors cursor-pointer",
                avatar === emoji
                  ? "border-[var(--pc-lime)] bg-[var(--pc-lime)]/15"
                  : "border-[var(--pc-border)] bg-[var(--pc-bg-elevated)]"
              )}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>

      <PixelInput id="name" name="name" label="Name" defaultValue={user.name} required />
      <PixelInput id="email" label="Email" defaultValue={user.email} disabled />

      {state.error && <p className="text-[var(--pc-red)] text-sm">{state.error}</p>}
      {state.success && <p className="text-[var(--pc-lime)] text-sm">Profile updated!</p>}
      <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
    </form>
  );
}
