import Link from "next/link";
import { PixelCard } from "@/components/ui/pixel-card";
import { formatCurrency } from "@/lib/utils";
import type { Group } from "@/types";

export function GroupCard({
  group,
  memberCount,
  myNet,
}: {
  group: Group;
  memberCount: number;
  myNet: number;
}) {
  const tone =
    myNet > 0.01 ? "text-[var(--pc-lime)]" : myNet < -0.01 ? "text-[var(--pc-red)]" : "text-[var(--pc-text-dim)]";
  const label = myNet > 0.01 ? "you are owed" : myNet < -0.01 ? "you owe" : "settled up";

  return (
    <Link href={`/groups/${group.id}`}>
      <PixelCard className="hover:border-[var(--pc-lime)] transition-colors h-full">
        <div className="flex items-start justify-between mb-3">
          <span className="text-3xl">{group.avatar}</span>
          <span className={`text-sm ${tone}`}>{formatCurrency(Math.abs(myNet))}</span>
        </div>
        <h3 className="text-xl mb-1 truncate">{group.name}</h3>
        <p className="text-[var(--pc-text-dim)] text-sm mb-3 truncate">
          {group.description || "No description"}
        </p>
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--pc-text-muted)]">
            {memberCount} member{memberCount === 1 ? "" : "s"}
          </span>
          <span className={tone}>{label}</span>
        </div>
      </PixelCard>
    </Link>
  );
}
