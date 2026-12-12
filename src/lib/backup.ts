import { db } from '../db/database'
import { DEFAULT_SETTINGS } from '../db/settings'
import type { Expense, Settings, Transaction } from '../types'

export interface BarberBackup {
  format: 'barber-cashier-backup'
  version: 1
  exportedAt: string
  transactions: Transaction[]
  expenses: Expense[]
  settings: Settings
}

export async function createBackup(): Promise<BarberBackup> {
  const [transactions, expenses, settings] = await Promise.all([
    db.transactions.toArray(),
    db.expenses.toArray(),
    db.settings.get('app'),
  ])
  return {
    format: 'barber-cashier-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions,
    expenses,
    settings: settings ?? DEFAULT_SETTINGS,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDateKey(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function isTransaction(value: unknown): value is Transaction {
  if (!isRecord(value) || typeof value.id !== 'string' || typeof value.createdAt !== 'string' || !isDateKey(value.dateKey)) return false
  if (!Array.isArray(value.items) || !Number.isSafeInteger(value.total) || (value.total as number) < 0) return false
  return value.items.every((item) => isRecord(item) && typeof item.name === 'string' && Number.isSafeInteger(item.price) && (item.price as number) > 0)
}

function isExpense(value: unknown): value is Expense {
  return isRecord(value) && typeof value.id === 'string' && typeof value.createdAt === 'string' && isDateKey(value.dateKey) &&
    typeof value.name === 'string' && value.name.trim().length > 0 && Number.isSafeInteger(value.amount) && (value.amount as number) > 0 &&
    (value.note === undefined || typeof value.note === 'string')
}

export function parseBackup(text: string): BarberBackup {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('File bukan JSON yang valid.')
  }
  if (!isRecord(raw) || raw.format !== 'barber-cashier-backup' || raw.version !== 1 ||
    !Array.isArray(raw.transactions) || !Array.isArray(raw.expenses) ||
    !raw.transactions.every(isTransaction) || !raw.expenses.every(isExpense) || !isRecord(raw.settings) ||
    typeof raw.settings.shopName !== 'string' || !Number.isSafeInteger(raw.settings.openingBalance) ||
    (raw.settings.openingBalance as number) < 0) {
    throw new Error('Format cadangan tidak sesuai atau datanya rusak.')
  }
  const ids = [...raw.transactions.map((item) => (item as Transaction).id), ...raw.expenses.map((item) => (item as Expense).id)]
  if (new Set(ids).size !== ids.length) throw new Error('File cadangan memiliki ID data ganda.')
  return {
    format: 'barber-cashier-backup',
    version: 1,
    exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : new Date().toISOString(),
    transactions: raw.transactions as Transaction[],
    expenses: raw.expenses as Expense[],
    settings: { id: 'app', shopName: raw.settings.shopName, openingBalance: raw.settings.openingBalance as number },
  }
}

export async function restoreBackup(backup: BarberBackup): Promise<void> {
  await db.transaction('rw', db.transactions, db.expenses, db.settings, async () => {
    await Promise.all([db.transactions.clear(), db.expenses.clear(), db.settings.clear()])
    if (backup.transactions.length) await db.transactions.bulkAdd(backup.transactions)
    if (backup.expenses.length) await db.expenses.bulkAdd(backup.expenses)
    await db.settings.put(backup.settings)
  })
}
