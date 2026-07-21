import { nanoid } from "nanoid";
import { db } from "@/lib/db";
import type { Activity } from "@/types";

export function logActivity(groupId: string, userId: string, message: string) {
  db.prepare(
    `INSERT INTO Activity (id, groupId, userId, message) VALUES (?, ?, ?, ?)`
  ).run(nanoid(), groupId, userId, message);
}

export function getGroupActivity(groupId: string, limit = 20): Activity[] {
  return db
    .prepare(
      `SELECT * FROM Activity WHERE groupId = ? ORDER BY createdAt DESC LIMIT ?`
    )
    .all(groupId, limit) as Activity[];
}

export function getUserActivity(userId: string, limit = 20): Activity[] {
  return db
    .prepare(
      `SELECT Activity.* FROM Activity
       JOIN GroupMember ON GroupMember.groupId = Activity.groupId
       WHERE GroupMember.userId = ?
       ORDER BY Activity.createdAt DESC LIMIT ?`
    )
    .all(userId, limit) as Activity[];
}
