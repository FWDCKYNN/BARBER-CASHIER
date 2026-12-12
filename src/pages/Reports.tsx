import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import TransactionList from '../components/TransactionList'
import { db } from '../db/database'
import { getAllExpenses } from '../db/expenses'
import { formatRupiah } from '../lib/money'
import { toDateKey } from '../lib/date'
import type { Transaction } from '../types'

const PERIODS = ['Hari ini', 'Kemarin', '7 Hari', 'Bulan Ini', 'Pilih Tanggal']
type Range = { start: string; end: string }

function offsetDate(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

function getRange(period: string, customDate: string): Range {
  const today = toDateKey()
  if (period === 'Kemarin') return { start: offsetDate(-1), end: offsetDate(-1) }
  if (period === '7 Hari') return { start: offsetDate(-6), end: today }
  if (period === 'Bulan Ini') return { start: `${today.slice(0, 7)}-01`, end: today }
  if (period === 'Pilih Tanggal' && customDate) return { start: customDate, end: customDate }
  return { start: today, end: today }
}

function csvCell(value: string | number): string {
  return `"${String(value).replace(/"/g, '""')}"`
}

function exportCsv(range: Range, transactions: Transaction[], expenses: Awaited<ReturnType<typeof getAllExpenses>>) {
  const rows: (string | number)[][] = [['Jenis', 'Tanggal', 'Waktu', 'ID', 'Rincian', 'Nominal (Rp)']]
  for (const t of transactions) {
    rows.push(['Pemasukan', t.dateKey, new Date(t.createdAt).toLocaleTimeString('id-ID'), t.id, t.items.map((item) => item.name).join(', '), t.total])
  }
  for (const e of expenses) rows.push(['Pengeluaran', e.dateKey, new Date(e.createdAt).toLocaleTimeString('id-ID'), e.id, `${e.name}${e.note ? ` - ${e.note}` : ''}`, e.amount])
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `laporan-barber-${range.start}${range.end !== range.start ? `-${range.end}` : ''}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const [period, setPeriod] = useState(PERIODS[0])
  const [customDate, setCustomDate] = useState(toDateKey())
  const range = useMemo(() => getRange(period, customDate), [period, customDate])
  const data = useLiveQuery(async () => {
    const [allTransactions, allExpenses] = await Promise.all([db.transactions.toArray(), getAllExpenses()])
    const transactions = allTransactions.filter((item) => item.dateKey >= range.start && item.dateKey <= range.end)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    const expenses = allExpenses.filter((item) => item.dateKey >= range.start && item.dateKey <= range.end)
    const income = transactions.reduce((sum, item) => sum + item.total, 0)
    const expenseTotal = expenses.reduce((sum, item) => sum + item.amount, 0)
    const services = new Map<string, { count: number; revenue: number }>()
    transactions.forEach((transaction) => transaction.items.forEach((item) => {
      const current = services.get(item.name) ?? { count: 0, revenue: 0 }
      current.count += 1
      current.revenue += item.price
      services.set(item.name, current)
    }))
    const bestServices = [...services.entries()].map(([name, values]) => ({ name, ...values }))
      .sort((a, b) => b.count - a.count || b.revenue - a.revenue || a.name.localeCompare(b.name))
    return { transactions, expenses, income, expenseTotal, bestServices }
  }, [range.start, range.end])

  return (
    <>
      <PageHeader title="Laporan" subtitle={`${range.start}${range.end !== range.start ? ` – ${range.end}` : ''}`} />
      <div className="space-y-3 px-4">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {PERIODS.map((p) => <button key={p} onClick={() => setPeriod(p)} className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium ${p === period ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-600'}`}>{p}</button>)}
        </div>
        {period === 'Pilih Tanggal' && <label className="block text-sm font-medium">Tanggal <input type="date" value={customDate} max={toDateKey()} onChange={(event) => setCustomDate(event.target.value || toDateKey())} className="mt-1 h-11 w-full rounded-xl border border-neutral-200 bg-white px-3" /></label>}
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Pemasukan" value={formatRupiah(data?.income ?? 0)} />
          <StatCard label="Pengeluaran" value={formatRupiah(data?.expenseTotal ?? 0)} />
          <StatCard label="Pendapatan Bersih" value={formatRupiah((data?.income ?? 0) - (data?.expenseTotal ?? 0))} />
          <StatCard label="Jumlah Transaksi" value={String(data?.transactions.length ?? 0)} />
        </div>
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Layanan Terlaris</h2>
        {!data || data.bestServices.length === 0 ? <EmptyState text="Belum ada data." /> : (
          <ol className="space-y-2">{data.bestServices.slice(0, 5).map((service, index) => <li key={service.name} className="flex items-center justify-between rounded-xl bg-white p-3"><span className="min-w-0"><span className="mr-2 text-xs text-neutral-400">#{index + 1}</span><span className="text-sm font-semibold">{service.name}</span><span className="ml-2 text-xs text-neutral-500">{service.count}x</span></span><span className="shrink-0 text-sm">{formatRupiah(service.revenue)}</span></li>)}</ol>
        )}
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Transaksi</h2>
        {!data || data.transactions.length === 0 ? <EmptyState text="Belum ada transaksi." /> : <TransactionList transactions={data.transactions} />}
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Pengeluaran</h2>
        {!data || data.expenses.length === 0 ? <EmptyState text="Belum ada pengeluaran." /> : <ul className="space-y-2">{data.expenses.map((expense) => <li key={expense.id} className="flex justify-between rounded-xl bg-white p-3"><span className="text-sm">{expense.name}<span className="block text-xs text-neutral-400">{expense.dateKey}</span></span><span className="text-sm text-red-700">{formatRupiah(expense.amount)}</span></li>)}</ul>}
        <button disabled={!data || (data.transactions.length + data.expenses.length === 0)} onClick={() => data && exportCsv(range, data.transactions, data.expenses)} className="h-12 w-full rounded-2xl border border-neutral-300 font-medium text-neutral-700 disabled:opacity-40">Ekspor CSV</button>
      </div>
    </>
  )
}
