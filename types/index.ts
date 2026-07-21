export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  avatar: string | null;
  theme: string;
  createdAt: string;
};

export type PublicUser = Omit<User, "password">;

export type Group = {
  id: string;
  name: string;
  description: string | null;
  avatar: string;
  type: string;
  createdBy: string;
  createdAt: string;
};

export type GroupMember = {
  id: string;
  groupId: string;
  userId: string;
  joinedAt: string;
};

export type Expense = {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  category: string;
  notes: string | null;
  date: string;
  paidBy: string;
  recurrence: string;
  createdAt: string;
};

export type ExpenseSplit = {
  id: string;
  expenseId: string;
  userId: string;
  amount: number;
};

export type Settlement = {
  id: string;
  groupId: string;
  payerId: string;
  receiverId: string;
  amount: number;
  date: string;
};

export type Activity = {
  id: string;
  groupId: string;
  userId: string;
  message: string;
  createdAt: string;
};

export const AVATAR_OPTIONS = ["🙂", "😎", "🧑‍💻", "🦊", "🐼", "🐸", "🐵", "🦄", "👽", "🤖"] as const;

export const EXPENSE_CATEGORIES = [
  "Food",
  "Drinks",
  "Travel",
  "Shopping",
  "Fuel",
  "Entertainment",
  "Rent",
  "Bills",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const GROUP_TYPES = [
  { value: "trip", label: "Trip", emoji: "✈️" },
  { value: "friends", label: "Friends", emoji: "🎉" },
  { value: "flatmates", label: "Flatmates", emoji: "🏠" },
  { value: "office", label: "Office", emoji: "💼" },
  { value: "family", label: "Family", emoji: "👨‍👩‍👧‍👦" },
  { value: "party", label: "Party", emoji: "🥳" },
  { value: "custom", label: "Custom", emoji: "⭐" },
] as const;

export type BalanceEntry = {
  userId: string;
  name: string;
  avatar: string | null;
  net: number; // positive = is owed, negative = owes
};

export type DebtEntry = {
  from: string;
  fromName: string;
  to: string;
  toName: string;
  amount: number;
};
