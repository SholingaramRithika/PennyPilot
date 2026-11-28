import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { AppNotification, Category, SavingsGoal, Settings, Transaction } from '../types';

// Settings is stored as a single record keyed by 'app'.
export type StoredSettings = Settings & { key: string };

interface SmartSpendDB extends DBSchema {
  transactions: {
    key: string; // transaction.id (UUID)
    value: Transaction;
    indexes: { 'by-date': string };
  };
  categories: {
    key: string; // category.id
    value: Category;
  };
  settings: {
    key: string; // always 'app'
    value: StoredSettings;
  };
  goals: {
    key: string; // goal.id
    value: SavingsGoal;
  };
  notifications: {
    key: string; // notification id
    value: AppNotification;
  };
}

let dbPromise: Promise<IDBPDatabase<SmartSpendDB>>;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<SmartSpendDB>('smartspend-db', 1, {
      upgrade(db) {
        db.createObjectStore('transactions', { keyPath: 'id' }).createIndex('by-date', 'date');
        db.createObjectStore('categories', { keyPath: 'id' });
        db.createObjectStore('settings', { keyPath: 'key' });
        db.createObjectStore('goals', { keyPath: 'id' });
        db.createObjectStore('notifications', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}
