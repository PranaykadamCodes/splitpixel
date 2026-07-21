"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { deleteGroupAction } from "@/actions/groups";

export function DeleteGroupButton({ groupId, groupName }: { groupId: string; groupName: string }) {
  const { confirm, dialog } = useConfirm();
  const [, startTransition] = useTransition();

  return (
    <>
      <button
        onClick={() =>
          confirm(`Delete "${groupName}" permanently? All expenses and history will be lost.`, () =>
            startTransition(() => {
              deleteGroupAction(groupId);
            })
          )
        }
        className="flex items-center gap-1.5 text-[var(--pc-text-muted)] hover:text-[var(--pc-red)] text-sm uppercase cursor-pointer"
      >
        <Trash2 className="w-4 h-4" /> Delete group
      </button>
      {dialog}
    </>
  );
}
