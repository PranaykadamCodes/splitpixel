import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

// SplitPixel uses Node's built-in `node:sqlite` module as its database
// driver. This keeps the project runnable with zero external services and
// zero native binary downloads (handy behind restrictive networks). The
// schema mirrors prisma/schema.prisma 1:1, so migrating to Prisma +
// PostgreSQL later is a mechanical swap — see README.md.

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "splitpixel.db");

declare global {
  // eslint-disable-next-line no-var
  var __splitpixel_db__: DatabaseSync | undefined;
}

function createConnection() {
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

export const db = globalThis.__splitpixel_db__ ?? createConnection();
if (process.env.NODE_ENV !== "production") globalThis.__splitpixel_db__ = db;

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS User (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT,
      theme TEXT NOT NULL DEFAULT 'dark',
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS "Group" (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      avatar TEXT NOT NULL DEFAULT '🎉',
      type TEXT NOT NULL DEFAULT 'custom',
      createdBy TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (createdBy) REFERENCES User(id)
    );

    CREATE TABLE IF NOT EXISTS GroupMember (
      id TEXT PRIMARY KEY,
      groupId TEXT NOT NULL,
      userId TEXT NOT NULL,
      joinedAt TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(groupId, userId),
      FOREIGN KEY (groupId) REFERENCES "Group"(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS Expense (
      id TEXT PRIMARY KEY,
      groupId TEXT NOT NULL,
      title TEXT NOT NULL,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      notes TEXT,
      date TEXT NOT NULL,
      paidBy TEXT NOT NULL,
      recurrence TEXT NOT NULL DEFAULT 'none',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (groupId) REFERENCES "Group"(id) ON DELETE CASCADE,
      FOREIGN KEY (paidBy) REFERENCES User(id)
    );

    CREATE TABLE IF NOT EXISTS ExpenseSplit (
      id TEXT PRIMARY KEY,
      expenseId TEXT NOT NULL,
      userId TEXT NOT NULL,
      amount REAL NOT NULL,
      FOREIGN KEY (expenseId) REFERENCES Expense(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS Settlement (
      id TEXT PRIMARY KEY,
      groupId TEXT NOT NULL,
      payerId TEXT NOT NULL,
      receiverId TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (groupId) REFERENCES "Group"(id) ON DELETE CASCADE,
      FOREIGN KEY (payerId) REFERENCES User(id),
      FOREIGN KEY (receiverId) REFERENCES User(id)
    );

    CREATE TABLE IF NOT EXISTS Activity (
      id TEXT PRIMARY KEY,
      groupId TEXT NOT NULL,
      userId TEXT NOT NULL,
      message TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (groupId) REFERENCES "Group"(id) ON DELETE CASCADE,
      FOREIGN KEY (userId) REFERENCES User(id)
    );
  `);

  try {
    db.exec(`ALTER TABLE Expense ADD COLUMN recurrence TEXT NOT NULL DEFAULT 'none';`);
  } catch (e) {
    // Column might already exist, ignore
  }
}

migrate();
