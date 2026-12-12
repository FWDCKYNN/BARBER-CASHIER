import Dexie, { type Table } from 'dexie'
import type { Transaction, Expense, Settings } from '../types'

class BarberDB extends Dexie {
  transactions!: Table<Transaction, string>
  expenses!: Table<Expense, string>
  settings!: Table<Settings, string>

  constructor() {
    super('barber-cashier')
    this.version(1).stores({
      transactions: 'id, dateKey, createdAt',
      expenses: 'id, dateKey, createdAt',
    })
    this.version(2).stores({
      transactions: 'id, dateKey, createdAt',
      expenses: 'id, dateKey, createdAt',
      settings: 'id',
    })
  }
}

export const db = new BarberDB()
