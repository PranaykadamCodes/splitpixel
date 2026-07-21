"use client";

import { useState, useTransition } from "react";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { PixelButton } from "@/components/ui/pixel-button";
import { PixelInput } from "@/components/ui/pixel-input";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { addMemberAction, removeMemberAction } from "@/actions/groups";
import { X, UserPlus } from "lucide-react";
import type { PublicUser } from "@/types";

export function MemberList({
  groupId,
  members,
  currentUserId,
  createdBy,
}: {
  groupId: string;
  members: PublicUser[];
  currentUserId: string;
  createdBy: string;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const { confirm, dialog } = useConfirm();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await addMemberAction(groupId, email);
      if (res?.error) setError(res.error);
      else setEmail("");
    });
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {members.map((m) => (
          <div
            key={m.id}
            className="flex items-center gap-3 border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)]"
          >
            <PixelAvatar name={m.name} emoji={m.avatar} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate">
                {m.name} {m.id === currentUserId && <span className="text-[var(--pc-text-dim)]">(you)</span>}
                {m.id === createdBy && (
                  <span className="text-[var(--pc-amber)] text-xs ml-1.5 uppercase">owner</span>
                )}
              </p>
              <p className="truncate text-sm text-[var(--pc-text-dim)]">{m.email}</p>
            </div>
            {m.id !== createdBy && (
              <button
                onClick={() =>
                  confirm(`Remove ${m.name} from this group?`, () =>
                    removeMemberAction(groupId, m.id)
                  )
                }
                className="p-1.5 text-[var(--pc-text-muted)] hover:text-[var(--pc-red)] cursor-pointer"
                aria-label={`Remove ${m.name}`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2 items-end">
        <div className="flex-1">
          <PixelInput
            placeholder="friend@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error ?? undefined}
          />
        </div>
        <PixelButton type="submit" variant="surface" loading={isPending} disabled={!email}>
          <UserPlus className="w-4 h-4" />
        </PixelButton>
      </form>
      <p className="text-[var(--pc-text-dim)] text-sm">
        They need an existing SplitPixel account to be added.
      </p>
      {dialog}
    </div>
  );
}
