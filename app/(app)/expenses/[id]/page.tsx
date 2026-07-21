import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getExpenseById, getExpenseSplits, getGroupById, getGroupMembers, isGroupMember } from "@/lib/queries";
import { PixelCard, PixelCardHeader } from "@/components/ui/pixel-card";
import { PixelLinkButton } from "@/components/ui/pixel-button";
import { PixelAvatar } from "@/components/ui/pixel-avatar";
import { PixelBadge } from "@/components/ui/pixel-badge";
import { CATEGORY_EMOJI } from "@/lib/categories";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function ExpenseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const expense = await getExpenseById(id);
  if (!expense) notFound();

  const group = await getGroupById(expense.groupId);
  if (!group || !(await isGroupMember(group.id, user.id))) notFound();

  const members = await getGroupMembers(group.id);
  const splits = await getExpenseSplits(id);
  const memberById = Object.fromEntries(members.map((m) => [m.id, m]));
  const payer = memberById[expense.paidBy];

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <Link href={`/groups/${group.id}`} className="text-[var(--pc-cyan)] text-sm uppercase">
        ← Back to {group.name}
      </Link>

      <PixelCard glow="lime">
        <PixelCardHeader
          eyebrow={expense.category.toUpperCase()}
          title={
            <span className="flex items-center gap-2">
              <span className="text-2xl">{CATEGORY_EMOJI[expense.category] ?? "📦"}</span>
              {expense.title}
            </span>
          }
          action={<PixelLinkButton href={`/expenses/${id}/edit`} size="sm">Edit</PixelLinkButton>}
        />

        <p className="font-display text-3xl text-[var(--pc-lime)] mb-4">
          {formatCurrency(expense.amount)}
        </p>

        <div className="flex flex-wrap gap-2 mb-5">
          <PixelBadge tone="cyan">{formatDate(expense.date)}</PixelBadge>
          <PixelBadge tone="pink">Paid by {payer?.name ?? "unknown"}</PixelBadge>
        </div>

        {expense.notes && (
          <p className="text-[var(--pc-text-muted)] mb-5">{expense.notes}</p>
        )}

        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-3">SPLIT BETWEEN</p>
        <div className="space-y-2">
          {splits.map((s) => {
            const m = memberById[s.userId];
            return (
              <div
                key={s.id}
                className="flex items-center justify-between border-2 border-[var(--pc-border)] pixel-notch-sm px-3 py-2.5 bg-[var(--pc-bg-elevated)]"
              >
                <div className="flex items-center gap-3">
                  <PixelAvatar name={m?.name ?? "?"} emoji={m?.avatar} size="sm" />
                  <span>{m?.name ?? "Unknown member"}</span>
                </div>
                <span>{formatCurrency(s.amount)}</span>
              </div>
            );
          })}
        </div>
      </PixelCard>
    </div>
  );
}
