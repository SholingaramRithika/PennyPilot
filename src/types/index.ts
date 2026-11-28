export type TransactionType = 'income' | 'expense';

export type PaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer'
  | 'Other';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface Category {
  id: string; // UUID
  name: string;
  icon: string; // Lucide icon name (see utils/categoryMeta.ts)
  color: string; // hex colour used for the category tint
  budget?: number; // monthly budget amount (optional)
  kind?: TransactionType; // which transaction type this category is offered for; omitted = both
}

export interface Transaction {
  id: string; // UUID
  amount: number; // positive number
  type: TransactionType;
  categoryId: string;
  description?: string;
  date: string; // ISO date (YYYY-MM-DD)
  time: string; // HH:mm
  paymentMethod: PaymentMethod;
  notes?: string;
  tags?: string[];
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // ISO date
  description?: string;
  icon?: string;
  color?: string;
}

export interface Settings {
  displayName?: string; // shown in the dashboard greeting
  currency: string; // e.g., 'INR'
  dailyBudget?: number;
  adaptiveDaily?: boolean;
  monthlyBudget?: number;
  alertThresholds?: {
    warning: number; // percent
    critical: number; // percent
  };
}

export interface AppNotification {
  id: string;
  message: string;
  type: string; // 'info' | 'warning' | 'danger' | 'success'
  createdAt: string;
  read: boolean;
}
