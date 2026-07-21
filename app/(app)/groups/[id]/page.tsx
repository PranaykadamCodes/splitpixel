import { notFound, redirect } from "next/navigation";
import { getCurrentUser, toPublicUsers } from "@/lib/auth";
import { getGroupById, getGroupMembers, isGroupMember, getGroupExpenses } from "@/lib/queries";
import { getGroupActivity } from "@/actions/activity";
import { computeGroupBalances } from "@/lib/balances";
import { PixelLinkButton } from "@/components/ui/pixel-button";
import { PixelTabs } from "@/components/ui/pixel-tabs";
import { PixelCard } from "@/components/ui/pixel-card";
import { MemberList } from "@/components/group/member-list";
import { BalancesPanel } from "@/components/group/balances-panel";
import { ExpenseList } from "@/components/expense/expense-list";
import { ExpenseCalendar } from "@/components/group/expense-calendar";
import { DeleteGroupButton } from "@/components/group/delete-group-button";
import { formatRelativeTime } from "@/lib/utils";

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const group = await getGroupById(id);
  if (!group) notFound();
  if (!(await isGroupMember(id, user.id))) notFound();

  const members = await getGroupMembers(id);
  const expenses = await getGroupExpenses(id);
  const activity = await getGroupActivity(id, 30);
  const { balances, debts } = await computeGroupBalances(id);

  const paidByName = Object.fromEntries(members.map((m) => [m.id, m.name]));

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{group.avatar}</span>
          <div>
            <h1 className="text-3xl">{group.name}</h1>
            {group.description && (
              <p className="text-[var(--pc-text-muted)]">{group.description}</p>
            )}
          </div>
        </div>
        <PixelLinkButton href={`/groups/${id}/expenses/new`}>+ Add expense</PixelLinkButton>
      </div>

      <PixelCard>
        <PixelTabs
          defaultTab="expenses"
          tabs={[
            {
              key: "expenses",
              label: `Expenses (${expenses.length})`,
              content: (
                <ExpenseList
                  expenses={expenses.map((e) => ({ ...e }))}
                  groupId={id}
                  paidByName={paidByName}
                />
              ),
            },
            {
              key: "calendar",
              label: "Calendar",
              content: (
                <ExpenseCalendar
                  expenses={expenses.map((e) => ({ ...e }))}
                  paidByName={paidByName}
                />
              ),
            },
            {
              key: "balances",
              label: "Balances",
              content: (
                <BalancesPanel
                  groupId={id}
                  balances={balances}
                  debts={debts}
                  currentUserId={user.id}
                />
              ),
            },
            {
              key: "members",
              label: `Members (${members.length})`,
              content: (
                <MemberList
                  groupId={id}
                  members={toPublicUsers(members)}
                  currentUserId={user.id}
                  createdBy={group.createdBy}
                />
              ),
            },
            {
              key: "activity",
              label: "Activity",
              content:
                activity.length === 0 ? (
                  <p className="text-[var(--pc-text-muted)]">No activity yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {activity.map((a) => (
                      <li key={a.id} className="text-sm border-l-2 border-[var(--pc-border)] pl-3">
                        <p>{a.message}</p>
                        <p className="text-[var(--pc-text-dim)]">{formatRelativeTime(a.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                ),
            },
          ]}
        />
      </PixelCard>

      {group.createdBy === user.id && (
        <div className="flex justify-end">
          <DeleteGroupButton groupId={id} groupName={group.name} />
        </div>
      )}
    </div>
  );
}
