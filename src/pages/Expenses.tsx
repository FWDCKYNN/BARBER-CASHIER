import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'

// Tahap 1: tata letak saja. Fungsi simpan/edit/hapus di Tahap 4.
export default function Expenses() {
  return (
    <>
      <PageHeader title="Pengeluaran" subtitle="Catat uang keluar" />
      <div className="space-y-3 px-4">
        <div className="space-y-3 rounded-2xl bg-white p-4">
          <input
            placeholder="Nama pengeluaran"
            className="h-12 w-full rounded-xl border border-neutral-200 px-3"
          />
          <input
            inputMode="numeric"
            placeholder="Nominal (Rp)"
            className="h-12 w-full rounded-xl border border-neutral-200 px-3"
          />
          <input
            placeholder="Catatan (opsional)"
            className="h-12 w-full rounded-xl border border-neutral-200 px-3"
          />
          <button
            disabled
            className="h-12 w-full rounded-xl bg-neutral-900 font-semibold text-white disabled:bg-neutral-300"
          >
            Simpan Pengeluaran
          </button>
        </div>
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Riwayat Pengeluaran</h2>
        <EmptyState text="Belum ada pengeluaran." />
      </div>
    </>
  )
}