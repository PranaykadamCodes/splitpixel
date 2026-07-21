import { notFound, redirect } from "next/navigation";
import { getCurrentUser, toPublicUsers } from "@/lib/auth";
import { getGroupById, getGroupMembers, isGroupMember } from "@/lib/queries";
import { PixelCard } from "@/components/ui/pixel-card";
import { ExpenseForm } from "@/components/expense/expense-form";

export default async function NewExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const group = await getGroupById(id);
  if (!group || !(await isGroupMember(id, user.id))) notFound();

  const members = await getGroupMembers(id);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <p className="font-display text-[10px] text-[var(--pc-lime)] mb-2">
          {group.avatar} {group.name.toUpperCase()}
        </p>
        <h1 className="text-3xl">Add an expense</h1>
      </div>
      <PixelCard glow="cyan">
        <ExpenseForm
          groupId={id}
          members={toPublicUsers(members)}
          currentUserId={user.id}
          mode="create"
        />
      </PixelCard>
    </div>
  );
}
