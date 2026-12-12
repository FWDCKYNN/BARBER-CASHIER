import { db } from './database'
import { toDateKey } from '../lib/date'
import type { Expense } from '../types'

function makeId(now: Date): string {
  const day = toDateKey(now).replace(/-/g, '')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')
  return `EXP-${day}-${rand}`
}

export async function saveExpense(input: { name: string; amount: number; note?: string }, id?: string): Promise<Expense> {
  const name = input.name.trim()
  const note = input.note?.trim() || undefined
  if (!name) throw new Error('Nama pengeluaran wajib diisi')
  if (!Number.isSafeInteger(input.amount) || input.amount <= 0) throw new Error('Nominal harus lebih dari nol')

  const now = new Date()
  const existing = id ? await db.expenses.get(id) : undefined
  const expense: Expense = {
    id: existing?.id ?? makeId(now),
    createdAt: existing?.createdAt ?? now.toISOString(),
    dateKey: existing?.dateKey ?? toDateKey(now),
    name,
    amount: input.amount,
    ...(note ? { note } : {}),
  }
  await db.expenses.put(expense)
  return expense
}

export async function deleteExpense(id: string): Promise<void> {
  await db.expenses.delete(id)
}

export async function getAllExpenses(): Promise<Expense[]> {
  const list = await db.expenses.toArray()
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
