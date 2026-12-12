import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import { formatRupiah } from '../lib/money'

const PERIODS = ['Hari ini', 'Kemarin', '7 Hari', 'Bulan Ini', 'Pilih Tanggal']

// Tahap 1: tata letak saja. Filter, data, dan CSV di Tahap 6.
export default function Reports() {
  const [period, setPeriod] = useState(PERIODS[0])
  return (
    <>
      <PageHeader title="Laporan" />
      <div className="space-y-3 px-4">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {PERIODS.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-medium ${
                p === period ? 'bg-neutral-900 text-white' : 'bg-white text-neutral-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Pemasukan" value={formatRupiah(0)} />
          <StatCard label="Pengeluaran" value={formatRupiah(0)} />
          <StatCard label="Pendapatan Bersih" value={formatRupiah(0)} />
          <StatCard label="Jumlah Transaksi" value="0" />
        </div>
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Layanan Terlaris</h2>
        <EmptyState text="Belum ada data." />
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Transaksi</h2>
        <EmptyState text="Belum ada transaksi." />
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Pengeluaran</h2>
        <EmptyState text="Belum ada pengeluaran." />
        <button
          disabled
          className="h-12 w-full rounded-2xl border border-neutral-300 font-medium text-neutral-700 disabled:opacity-40"
        >
          Ekspor CSV
        </button>
      </div>
    </>
  )
}