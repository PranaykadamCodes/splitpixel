import { notFound, redirect } from "next/navigation";
import { getCurrentUser, toPublicUsers } from "@/lib/auth";
import { getExpenseById, getExpenseSplits, getGroupById, getGroupMembers, isGroupMember } from "@/lib/queries";
import { PixelCard } from "@/components/ui/pixel-card";
import { ExpenseForm } from "@/components/expense/expense-form";

export default async function EditExpensePage({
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

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">
          {group.avatar} {group.name.toUpperCase()}
        </p>
        <h1 className="text-3xl">Edit expense</h1>
      </div>
      <PixelCard glow="cyan">
        <ExpenseForm
          groupId={group.id}
          members={toPublicUsers(members)}
          currentUserId={user.id}
          mode="edit"
          expense={{ ...expense }}
          existingSplits={splits.map((s) => ({ ...s }))}
        />
      </PixelCard>
    </div>
  );
}
