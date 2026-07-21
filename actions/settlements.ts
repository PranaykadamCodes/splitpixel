"use server";

import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, findUserById } from "@/lib/auth";
import { settlementSchema } from "@/lib/validators";
import { logActivity } from "@/actions/activity";

export type ActionState = { error?: string; success?: boolean };

export async function createSettlementAction(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = settlementSchema.safeParse({
    groupId: formData.get("groupId"),
    payerId: formData.get("payerId"),
    receiverId: formData.get("receiverId"),
    amount: Number(formData.get("amount")),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { groupId, payerId, receiverId, amount } = parsed.data;

  const payer = await findUserById(payerId);
  const receiver = await findUserById(receiverId);

  if (payer && receiver) {
    await db.settlement.create({
      data: {
        id: nanoid(),
        groupId,
        payerId,
        receiverId,
        amount,
      },
    });

    await logActivity(
      groupId,
      user.id,
      `${payer.name} settled ₹${amount.toFixed(2)} with ${receiver.name}`
    );
  }

  revalidatePath(`/groups/${groupId}`);
  return { success: true };
}

