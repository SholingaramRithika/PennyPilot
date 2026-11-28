import { getDB } from '../storage/idb';
import { v4 as uuidv4 } from 'uuid';
import type { Transaction, Category, Settings, SavingsGoal } from '../types';
import { DEFAULT_CATEGORIES } from '../utils/constants';

export const transactionService = {
  async getAll() {
    const db = await getDB();
    return db.getAll('transactions');
  },
  async add(tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date().toISOString();
    const record: Transaction = { ...tx, id: uuidv4(), createdAt: now, updatedAt: now };
    const db = await getDB();
    await db.put('transactions', record);
    return record;
  },
  async update(id: string, updates: Partial<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>>) {
    const db = await getDB();
    const existing = await db.get('transactions', id);
    if (!existing) throw new Error('Transaction not found');
    const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() } as Transaction;
    await db.put('transactions', updated);
    return updated;
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('transactions', id);
  },
};

export const categoryService = {
  async getAll() {
    const db = await getDB();
    return db.getAll('categories');
  },
  async add(cat: Omit<Category, 'id'>) {
    const record: Category = { ...cat, id: uuidv4() };
    const db = await getDB();
    await db.put('categories', record);
    return record;
  },
  async update(id: string, updates: Partial<Omit<Category, 'id'>>) {
    const db = await getDB();
    const existing = await db.get('categories', id);
    if (!existing) throw new Error('Category not found');
    const updated = { ...existing, ...updates } as Category;
    await db.put('categories', updated);
    return updated;
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('categories', id);
  },
};

/**
 * Seeds the default categories when the store is empty.
 * Runs inside a single readwrite transaction, so calling it twice
 * (for example under React StrictMode) cannot create duplicates.
 */
export async function ensureDefaultCategories() {
  const db = await getDB();
  const tx = db.transaction('categories', 'readwrite');
  const count = await tx.store.count();
  if (count === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await tx.store.put({ ...cat, id: uuidv4() });
    }
  }
  await tx.done;
}

export const settingsService = {
  async get(): Promise<Settings> {
    const db = await getDB();
    const stored = await db.get('settings', 'app');
    if (!stored) return { currency: 'INR' };
    const { key: _key, ...settings } = stored;
    return settings;
  },
  async set(settings: Settings) {
    const db = await getDB();
    await db.put('settings', { ...settings, key: 'app' });
  },
};

export const goalService = {
  async getAll() {
    const db = await getDB();
    return db.getAll('goals');
  },
  async add(goal: Omit<SavingsGoal, 'id'>) {
    const record: SavingsGoal = { ...goal, id: uuidv4() };
    const db = await getDB();
    await db.put('goals', record);
    return record;
  },
  async update(id: string, updates: Partial<Omit<SavingsGoal, 'id'>>) {
    const db = await getDB();
    const existing = await db.get('goals', id);
    if (!existing) throw new Error('Goal not found');
    const updated = { ...existing, ...updates } as SavingsGoal;
    await db.put('goals', updated);
    return updated;
  },
  async delete(id: string) {
    const db = await getDB();
    await db.delete('goals', id);
  },
};

/** Removes every record from the app's stores. Used by "Reset data" in Settings. */
export async function clearAllData() {
  const db = await getDB();
  const tx = db.transaction(['transactions', 'categories', 'settings', 'goals', 'notifications'], 'readwrite');
  await Promise.all([
    tx.objectStore('transactions').clear(),
    tx.objectStore('categories').clear(),
    tx.objectStore('settings').clear(),
    tx.objectStore('goals').clear(),
    tx.objectStore('notifications').clear(),
  ]);
  await tx.done;
}
