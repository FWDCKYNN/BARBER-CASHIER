import Dexie, { type Table } from 'dexie'
import type { Transaction, Expense } from '../types'

class BarberDB extends Dexie {
  transactions!: Table<Transaction, string>
  expenses!: Table<Expense, string>

  constructor() {
    super('barber-cashier')
    this.version(1).stores({
      transactions: 'id, dateKey, createdAt',
      expenses: 'id, dateKey, createdAt',
    })
  }
}

export const db = new BarberDB()