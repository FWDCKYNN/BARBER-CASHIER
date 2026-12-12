export type TabId = 'home' | 'cashier' | 'expenses' | 'reports'

export interface Service {
  id: string
  name: string
  price: number // rupiah, bilangan bulat
}

export interface TransactionItem {
  name: string
  price: number
}

export interface Transaction {
  id: string
  createdAt: string // ISO timestamp
  dateKey: string // YYYY-MM-DD
  items: TransactionItem[]
  total: number
}

export interface Expense {
  id: string
  createdAt: string
  dateKey: string
  name: string
  amount: number
  note?: string
}

export interface Settings {
  id: string
  shopName: string
  openingBalance: number
}
