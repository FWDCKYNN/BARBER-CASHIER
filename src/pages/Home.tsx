import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import TransactionList from '../components/TransactionList'
import SettingsDialog from '../components/SettingsDialog'
import { db } from '../db/database'
import { getSettings } from '../db/settings'
import { formatRupiah } from '../lib/money'
import { formatLongDate, toDateKey } from '../lib/date'

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const todayKey = toDateKey()
  const data = useLiveQuery(async () => {
    const [transactions, expenses, settings] = await Promise.all([
      db.transactions.toArray(),
      db.expenses.toArray(),
      getSettings(),
    ])
    const todayTransactions = transactions.filter((item) => item.dateKey === todayKey)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const todayExpenses = expenses.filter((item) => item.dateKey === todayKey)
    const incomeToday = todayTransactions.reduce((sum, item) => sum + item.total, 0)
    const expenseToday = todayExpenses.reduce((sum, item) => sum + item.amount, 0)
    const lifetimeIncome = transactions.reduce((sum, item) => sum + item.total, 0)
    const lifetimeExpense = expenses.reduce((sum, item) => sum + item.amount, 0)
    return {
      todayTransactions,
      shopName: settings.shopName,
      incomeToday,
      expenseToday,
      cashBalance: settings.openingBalance + lifetimeIncome - lifetimeExpense,
    }
  }, [todayKey])

  return (
    <>
      <PageHeader
        title={data?.shopName ?? 'Beranda'}
        subtitle={formatLongDate()}
        action={<button aria-label="Pengaturan" title="Pengaturan" onClick={() => setSettingsOpen(true)} className="-mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-xl active:bg-neutral-200">⚙️</button>}
      />
      <div className="space-y-3 px-4">
        <StatCard tone="dark" label="Pendapatan Bersih Hari Ini" value={formatRupiah((data?.incomeToday ?? 0) - (data?.expenseToday ?? 0))} />
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Pemasukan" value={formatRupiah(data?.incomeToday ?? 0)} />
          <StatCard label="Pengeluaran" value={formatRupiah(data?.expenseToday ?? 0)} />
          <StatCard label="Pelanggan" value={String(data?.todayTransactions.length ?? 0)} />
          <StatCard label="Saldo Kas" value={formatRupiah(data?.cashBalance ?? 0)} />
        </div>
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Riwayat Terbaru</h2>
        {!data || data.todayTransactions.length === 0
          ? <EmptyState text="Belum ada transaksi hari ini." />
          : <TransactionList transactions={data.todayTransactions.slice(0, 5)} />}
      </div>
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  )
}
