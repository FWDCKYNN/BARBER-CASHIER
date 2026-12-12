import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import EmptyState from '../components/EmptyState'
import { formatRupiah } from '../lib/money'
import { formatLongDate } from '../lib/date'

// Tahap 1: angka masih 0 (belum ada data). Perhitungan nyata di Tahap 5.
export default function Home() {
  return (
    <>
      <PageHeader title="Beranda" subtitle={formatLongDate()} />
      <div className="space-y-3 px-4">
        <StatCard tone="dark" label="Pendapatan Bersih Hari Ini" value={formatRupiah(0)} />
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="Pemasukan" value={formatRupiah(0)} />
          <StatCard label="Pengeluaran" value={formatRupiah(0)} />
          <StatCard label="Pelanggan" value="0" />
          <StatCard label="Saldo Kas" value={formatRupiah(0)} />
        </div>
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Riwayat Terbaru</h2>
        <EmptyState text="Belum ada transaksi hari ini." />
      </div>
    </>
  )
}