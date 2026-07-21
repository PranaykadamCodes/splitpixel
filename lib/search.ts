import { db } from "@/lib/db";
import type { Expense, Group, User } from "@/types";

export function searchGroups(userId: string, q: string): Group[] {
  return db
    .prepare(
      `SELECT "Group".* FROM "Group"
       JOIN GroupMember ON GroupMember.groupId = "Group".id
       WHERE GroupMember.userId = ? AND "Group".name LIKE ?
       ORDER BY "Group".createdAt DESC`
    )
    .all(userId, `%${q}%`) as Group[];
}

export function searchExpenses(userId: string, q: string): (Expense & { groupName: string })[] {
  return db
    .prepare(
      `SELECT Expense.*, "Group".name as groupName FROM Expense
       JOIN "Group" ON "Group".id = Expense.groupId
       JOIN GroupMember ON GroupMember.groupId = "Group".id
       WHERE GroupMember.userId = ? AND Expense.title LIKE ?
       GROUP BY Expense.id
       ORDER BY Expense.date DESC`
    )
    .all(userId, `%${q}%`) as (Expense & { groupName: string })[];
}

export function searchMembers(userId: string, q: string): User[] {
  return db
    .prepare(
      `SELECT DISTINCT User.* FROM User
       JOIN GroupMember gm1 ON gm1.userId = User.id
       JOIN GroupMember gm2 ON gm2.groupId = gm1.groupId
       WHERE gm2.userId = ? AND User.id != ? AND (User.name LIKE ? OR User.email LIKE ?)`
    )
    .all(userId, userId, `%${q}%`, `%${q}%`) as User[];
}
