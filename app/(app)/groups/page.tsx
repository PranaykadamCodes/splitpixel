import { getCurrentUser } from "@/lib/auth";
import { getUserGroups, getGroupMembers } from "@/lib/queries";
import { computeGroupBalances } from "@/lib/balances";
import { GroupCard } from "@/components/group/group-card";
import { PixelLinkButton } from "@/components/ui/pixel-button";
import { EmptyState } from "@/components/ui/empty-state";

export default async function GroupsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const groups = getUserGroups(user.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">GROUPS</p>
          <h1 className="text-3xl">Your groups</h1>
        </div>
        <PixelLinkButton href="/groups/new">+ New group</PixelLinkButton>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          emoji="🎲"
          title="No groups yet"
          description="Start one for a trip, your flat, or your office lunch crew."
          action={<PixelLinkButton href="/groups/new">Create your first group</PixelLinkButton>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => {
            const members = getGroupMembers(group.id);
            const { balances } = computeGroupBalances(group.id);
            const mine = balances.find((b) => b.userId === user.id);
            return (
              <GroupCard
                key={group.id}
                group={group}
                memberCount={members.length}
                myNet={mine?.net ?? 0}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
