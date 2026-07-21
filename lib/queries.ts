import { db } from "@/lib/db";
import type { Expense, ExpenseSplit, Group, GroupMember, Settlement, User } from "@/types";

export function getUserGroups(userId: string): Group[] {
  return db
    .prepare(
      `SELECT "Group".* FROM "Group"
       JOIN GroupMember ON GroupMember.groupId = "Group".id
       WHERE GroupMember.userId = ?
       ORDER BY "Group".createdAt DESC`
    )
    .all(userId) as Group[];
}

export function getGroupById(groupId: string): Group | undefined {
  return db.prepare(`SELECT * FROM "Group" WHERE id = ?`).get(groupId) as
    | Group
    | undefined;
}

export function getGroupMembers(groupId: string): User[] {
  return db
    .prepare(
      `SELECT User.* FROM User
       JOIN GroupMember ON GroupMember.userId = User.id
       WHERE GroupMember.groupId = ?`
    )
    .all(groupId) as User[];
}

export function isGroupMember(groupId: string, userId: string): boolean {
  const row = db
    .prepare(`SELECT id FROM GroupMember WHERE groupId = ? AND userId = ?`)
    .get(groupId, userId) as GroupMember | undefined;
  return !!row;
}

export function getExpenseById(expenseId: string): Expense | undefined {
  return db.prepare("SELECT * FROM Expense WHERE id = ?").get(expenseId) as
    | Expense
    | undefined;
}

export function getExpenseSplits(expenseId: string): ExpenseSplit[] {
  return db
    .prepare("SELECT * FROM ExpenseSplit WHERE expenseId = ?")
    .all(expenseId) as ExpenseSplit[];
}

export function getGroupExpenses(groupId: string): Expense[] {
  return db
    .prepare("SELECT * FROM Expense WHERE groupId = ? ORDER BY date DESC, createdAt DESC")
    .all(groupId) as Expense[];
}

export function getGroupSettlements(groupId: string): Settlement[] {
  return db
    .prepare("SELECT * FROM Settlement WHERE groupId = ? ORDER BY date DESC")
    .all(groupId) as Settlement[];
}
