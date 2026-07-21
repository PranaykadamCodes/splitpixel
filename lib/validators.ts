import { z } from "zod";
import { EXPENSE_CATEGORIES } from "@/types";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const groupSchema = z.object({
  name: z.string().min(2, "Group name is required"),
  description: z.string().optional(),
  avatar: z.string().min(1).default("🎉"),
  type: z.string().default("custom"),
  memberEmails: z.array(z.string().email()).optional().default([]),
});

export const expenseSplitSchema = z.object({
  userId: z.string(),
  amount: z.number(),
});

export const expenseSchema = z.object({
  groupId: z.string(),
  title: z.string().min(1, "Title is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  category: z.enum(EXPENSE_CATEGORIES),
  notes: z.string().optional(),
  date: z.string(),
  paidBy: z.string(),
  recurrence: z.enum(["none", "daily", "weekly", "monthly", "yearly"]).default("none"),
  splitType: z.enum(["equal", "exact"]),
  participantIds: z.array(z.string()).min(1, "Select at least one member"),
  exactSplits: z.array(expenseSplitSchema).optional(),
});

export const settlementSchema = z.object({
  groupId: z.string(),
  payerId: z.string(),
  receiverId: z.string(),
  amount: z.number().positive(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GroupInput = z.infer<typeof groupSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type SettlementInput = z.infer<typeof settlementSchema>;
