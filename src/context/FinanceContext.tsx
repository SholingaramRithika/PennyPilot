import { createContext, useContext, useEffect, useState } from 'react';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import type { Transaction, Category, Settings, SavingsGoal } from '../types';
import { transactionService, categoryService, settingsService, goalService, ensureDefaultCategories, clearAllData } from '../services/dataService';
import { notificationService } from '../services/notificationService';
import { getTodayTotals } from '../utils/calculations';

type NewTransaction = Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>;

interface FinanceContextProps {
  transactions: Transaction[];
  categories: Category[];
  settings: Settings;
  goals: SavingsGoal[];
  loading: boolean;
  addTransaction: (tx: NewTransaction) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<NewTransaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addCategory: (cat: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Omit<Category, 'id'>>) => Promise<void>;
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => Promise<void>;
  updateGoal: (id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  updateSettings: (newSettings: Settings) => Promise<void>;
  resetAllData: () => Promise<void>;
  // setters for internal components (e.g., initializer)
  setCategories: Dispatch<SetStateAction<Category[]>>;
  setSettings: Dispatch<SetStateAction<Settings>>;
  setGoals: Dispatch<SetStateAction<SavingsGoal[]>>;
}

const FinanceContext = createContext<FinanceContextProps | undefined>(undefined);

export const useFinance = () => {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('FinanceContext not within provider');
  return ctx;
};

export const FinanceProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings>({ currency: 'INR' });
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);

  // Load initial data. Seeding is idempotent, so the StrictMode double-run is harmless.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await ensureDefaultCategories();
      const [txs, cats, sett, gls] = await Promise.all([
        transactionService.getAll(),
        categoryService.getAll(),
        settingsService.get(),
        goalService.getAll(),
      ]);
      if (cancelled) return;
      setTransactions(txs);
      setCategories(cats);
      setSettings(sett);
      setGoals(gls);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const checkDailyBudget = async (list: Transaction[]) => {
    const dailyBudget = settings.dailyBudget;
    if (!dailyBudget) return;
    const { expense: todayExpense } = getTodayTotals(list);
    const warning = settings.alertThresholds?.warning ?? 75;
    const critical = settings.alertThresholds?.critical ?? 90;
    const percent = (todayExpense / dailyBudget) * 100;
    if (percent >= 100) {
      await notificationService.add('Daily budget exceeded', 'danger');
    } else if (percent >= critical) {
      await notificationService.add('Daily budget critical warning', 'warning');
    } else if (percent >= warning) {
      await notificationService.add('Daily budget warning', 'info');
    }
  };

  const addTransaction = async (tx: NewTransaction) => {
    const record = await transactionService.add(tx);
    const next = [...transactions, record];
    setTransactions(next);
    await checkDailyBudget(next);
  };

  const updateTransaction = async (id: string, updates: Partial<NewTransaction>) => {
    const updated = await transactionService.update(id, updates);
    const next = transactions.map((t) => (t.id === id ? updated : t));
    setTransactions(next);
    await checkDailyBudget(next);
  };

  const deleteTransaction = async (id: string) => {
    await transactionService.delete(id);
    const next = transactions.filter((t) => t.id !== id);
    setTransactions(next);
    await checkDailyBudget(next);
  };

  // Category helpers
  const addCategory = async (cat: Omit<Category, 'id'>) => {
    const record = await categoryService.add(cat);
    setCategories((prev) => [...prev, record]);
  };
  const updateCategory = async (id: string, updates: Partial<Omit<Category, 'id'>>) => {
    const updated = await categoryService.update(id, updates);
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
  };

  // Goal helpers
  const addGoal = async (goal: Omit<SavingsGoal, 'id'>) => {
    const record = await goalService.add(goal);
    setGoals((prev) => [...prev, record]);
  };
  const updateGoal = async (id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) => {
    const updated = await goalService.update(id, updates);
    setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
  };
  const deleteGoal = async (id: string) => {
    await goalService.delete(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  // Settings helper
  const updateSettings = async (newSettings: Settings) => {
    await settingsService.set(newSettings);
    setSettings(newSettings);
  };

  const resetAllData = async () => {
    await clearAllData();
    await ensureDefaultCategories();
    setTransactions([]);
    setGoals([]);
    setSettings({ currency: 'INR' });
    setCategories(await categoryService.getAll());
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        categories,
        settings,
        goals,
        loading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        updateCategory,
        addGoal,
        updateGoal,
        deleteGoal,
        updateSettings,
        resetAllData,
        setCategories,
        setSettings,
        setGoals,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};
