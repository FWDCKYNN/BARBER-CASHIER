import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import { SERVICES } from '../constants/services'
import { formatRupiah } from '../lib/money'

// Tahap 1: tata letak saja. Keranjang dan tombol berfungsi di Tahap 2-3.
export default function Cashier() {
  return (
    <>
      <PageHeader title="Kasir" subtitle="Pilih layanan" />
      <div className="px-4 pb-44">
        <div className="grid grid-cols-2 gap-3">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              className="min-h-[72px] rounded-2xl bg-white p-3 text-left active:bg-neutral-200"
            >
              <span className="block text-sm font-semibold">{s.name}</span>
              <span className="block text-sm text-neutral-500">{formatRupiah(s.price)}</span>
            </button>
          ))}
        </div>
        <button className="mt-3 h-12 w-full rounded-2xl border-2 border-dashed border-neutral-300 text-sm font-medium text-neutral-600">
          + Layanan Custom
        </button>

        <h2 className="pb-2 pt-5 text-sm font-semibold text-neutral-600">Keranjang</h2>
        <EmptyState text="Belum ada layanan dipilih." />
      </div>

      {/* Bar total + simpan, menempel di atas bottom nav */}
      <div className="fixed inset-x-0 bottom-16 z-10 border-t border-neutral-200 bg-white p-4 pb-4">
        <div className="mx-auto max-w-md">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-neutral-500">Total</span>
            <span className="text-xl font-bold">{formatRupiah(0)}</span>
          </div>
          <button
            disabled
            className="h-12 w-full rounded-2xl bg-neutral-900 font-semibold text-white disabled:bg-neutral-300"
          >
            Simpan Transaksi
          </button>
        </div>
      </div>
    </>
  )
}