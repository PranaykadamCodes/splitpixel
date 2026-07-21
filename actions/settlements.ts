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

  db.prepare(
    `INSERT INTO Settlement (id, groupId, payerId, receiverId, amount) VALUES (?, ?, ?, ?, ?)`
  ).run(nanoid(), groupId, payerId, receiverId, amount);

  const payer = findUserById(payerId);
  const receiver = findUserById(receiverId);
  logActivity(
    groupId,
    user.id,
    `${payer?.name ?? "Someone"} settled ₹${amount.toFixed(2)} with ${
      receiver?.name ?? "someone"
    }`
  );

  revalidatePath(`/groups/${groupId}`);
  return { success: true };
}

