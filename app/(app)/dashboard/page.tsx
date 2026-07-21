import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardSummary, getRecentExpensesForUser } from "@/lib/dashboard";
import { getUserActivity } from "@/actions/activity";
import { PixelCard, PixelCardHeader } from "@/components/ui/pixel-card";
import { PixelLinkButton } from "@/components/ui/pixel-button";
import { PixelBadge } from "@/components/ui/pixel-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CATEGORY_EMOJI } from "@/lib/categories";
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const summary = await getDashboardSummary(user.id);
  const recentExpenses = await getRecentExpensesForUser(user.id, 6);
  const activity = await getUserActivity(user.id, 8);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">DASHBOARD</p>
          <h1 className="text-3xl">Hey {user.name.split(" ")[0]} 👋</h1>
        </div>
        <PixelLinkButton href="/groups/new">+ New group</PixelLinkButton>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PixelCard className="!p-4">
          <p className="text-[var(--pc-text-dim)] text-sm uppercase mb-1">Total expenses</p>
          <p className="font-display text-lg text-[var(--pc-cyan)]">
            {formatCurrency(summary.totalExpenses)}
          </p>
        </PixelCard>
        <PixelCard className="!p-4" glow="red">
          <p className="text-[var(--pc-text-dim)] text-sm uppercase mb-1">You owe</p>
          <p className="font-display text-lg text-[var(--pc-red)]">
            {formatCurrency(summary.youOwe)}
          </p>
        </PixelCard>
        <PixelCard className="!p-4" glow="lime">
          <p className="text-[var(--pc-text-dim)] text-sm uppercase mb-1">You are owed</p>
          <p className="font-display text-lg text-[var(--pc-lime)]">
            {formatCurrency(summary.youAreOwed)}
          </p>
        </PixelCard>
        <PixelCard className="!p-4">
          <p className="text-[var(--pc-text-dim)] text-sm uppercase mb-1">Active groups</p>
          <p className="font-display text-lg">{summary.activeGroups}</p>
        </PixelCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PixelCard>
            <PixelCardHeader
              eyebrow="RECENT EXPENSES"
              title="What's been added"
              action={
                <Link href="/groups" className="text-[var(--pc-cyan)] text-sm uppercase">
                  View all
                </Link>
              }
            />
            {recentExpenses.length === 0 ? (
              <EmptyState
                emoji="🧾"
                title="No expenses yet"
                description="Create a group and add your first expense to see it here."
                action={<PixelLinkButton href="/groups/new">Create a group</PixelLinkButton>}
              />
            ) : (
              <div className="space-y-2">
                {recentExpenses.map((e) => (
                  <Link
                    key={e.id}
                    href={`/expenses/${e.id}`}
                    className="flex items-center justify-between gap-3 border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)] hover:border-[var(--pc-lime)] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl">{CATEGORY_EMOJI[e.category] ?? "📦"}</span>
                      <div className="min-w-0">
                        <p className="truncate">{e.title}</p>
                        <p className="text-[var(--pc-text-dim)] text-sm truncate">
                          {e.groupName} · {formatDate(e.date)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0">{formatCurrency(e.amount)}</span>
                  </Link>
                ))}
              </div>
            )}
          </PixelCard>
        </div>

        <PixelCard>
          <PixelCardHeader eyebrow="ACTIVITY" title="Latest updates" />
          {activity.length === 0 ? (
            <p className="text-[var(--pc-text-muted)]">Nothing here yet.</p>
          ) : (
            <ul className="space-y-3">
              {activity.map((a) => (
                <li key={a.id} className="text-sm">
                  <p>{a.message}</p>
                  <p className="text-[var(--pc-text-dim)]">{formatRelativeTime(a.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </PixelCard>
      </div>

      {summary.groups.length === 0 && (
        <PixelBadge tone="amber">Tip: create your first group to get started 🎮</PixelBadge>
      )}
    </div>
  );
}
