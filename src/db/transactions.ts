import { db } from './database'
import { toDateKey } from '../lib/date'
import { sumPrices } from '../lib/calc'
import type { Transaction, TransactionItem } from '../types'

function makeId(now: Date): string {
  const day = toDateKey(now).replace(/-/g, '')
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0')
  return `TRX-${day}-${rand}`
}

/** Simpan transaksi baru. Total dihitung ulang di sini, bukan dipercaya dari luar. */
export async function createTransaction(items: TransactionItem[]): Promise<Transaction> {
  if (items.length === 0) throw new Error('Keranjang kosong')

  const clean = items.map((i) => ({ name: i.name.trim(), price: i.price }))
  for (const i of clean) {
    if (!i.name) throw new Error('Nama layanan kosong')
    if (!Number.isSafeInteger(i.price) || i.price <= 0) throw new Error('Harga tidak valid')
  }

  const now = new Date()
  const trx: Transaction = {
    id: makeId(now),
    createdAt: now.toISOString(),
    dateKey: toDateKey(now),
    items: clean,
    total: sumPrices(clean),
  }
  await db.transactions.add(trx)
  return trx
}

export async function deleteTransaction(id: string): Promise<void> {
  await db.transactions.delete(id)
}

/** Transaksi pada satu tanggal, yang terbaru di atas */
export async function getTransactionsByDate(dateKey: string): Promise<Transaction[]> {
  const list = await db.transactions.where('dateKey').equals(dateKey).toArray()
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}