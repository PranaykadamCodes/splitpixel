import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { searchGroups, searchExpenses, searchMembers } from "@/lib/search";
import { PixelInput } from "@/components/ui/pixel-input";
import { PixelCard } from "@/components/ui/pixel-card";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { EmptyState } from "@/components/ui/empty-state";
import { CATEGORY_EMOJI } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const query = q.trim();
  const groups = query ? await searchGroups(user.id, query) : [];
  const expenses = query ? await searchExpenses(user.id, query) : [];
  const members = query ? await searchMembers(user.id, query) : [];
  const hasResults = groups.length + expenses.length + members.length > 0;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">SEARCH</p>
        <h1 className="text-3xl mb-4">Find anything</h1>
        <form>
          <PixelInput
            name="q"
            defaultValue={query}
            placeholder="Search groups, expenses, or members…"
            autoFocus
          />
        </form>
      </div>

      {!query && (
        <p className="text-[var(--pc-text-muted)]">Start typing to search across your groups.</p>
      )}

      {query && !hasResults && (
        <EmptyState emoji="🔍" title="No results" description={`Nothing matched "${query}"`} />
      )}

      {groups.length > 0 && (
        <PixelCard>
          <p className="font-display text-[10px] text-[var(--pc-lime)] mb-3">GROUPS</p>
          <div className="space-y-2">
            {groups.map((g) => (
              <Link
                key={g.id}
                href={`/groups/${g.id}`}
                className="flex items-center gap-3 border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)] hover:border-[var(--pc-lime)]"
              >
                <span className="text-xl">{g.avatar}</span>
                {g.name}
              </Link>
            ))}
          </div>
        </PixelCard>
      )}

      {expenses.length > 0 && (
        <PixelCard>
          <p className="font-display text-[10px] text-[var(--pc-cyan)] mb-3">EXPENSES</p>
          <div className="space-y-2">
            {expenses.map((e) => (
              <Link
                key={e.id}
                href={`/expenses/${e.id}`}
                className="flex items-center justify-between gap-3 border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)] hover:border-[var(--pc-lime)]"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="text-xl">{CATEGORY_EMOJI[e.category] ?? "📦"}</span>
                  <span className="truncate">
                    {e.title} <span className="text-[var(--pc-text-dim)]">· {e.groupName} · {formatDate(e.date)}</span>
                  </span>
                </span>
                <span className="shrink-0">{formatCurrency(e.amount)}</span>
              </Link>
            ))}
          </div>
        </PixelCard>
      )}

      {members.length > 0 && (
        <PixelCard>
          <p className="font-display text-[10px] text-[var(--pc-pink)] mb-3">MEMBERS</p>
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)]"
              >
                <PixelAvatar name={m.name} emoji={m.avatar} size="sm" />
                <div>
                  <p>{m.name}</p>
                  <p className="text-[var(--pc-text-dim)] text-sm">{m.email}</p>
                </div>
              </div>
            ))}
          </div>
        </PixelCard>
      )}
    </div>
  );
}
