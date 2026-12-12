import { useRef, useState } from 'react'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import { SERVICES } from '../constants/services'
import { formatRupiah } from '../lib/money'
import { sumPrices } from '../lib/calc'
import type { Service } from '../types'

interface CartItem {
  key: number
  name: string
  price: number
}

export default function Cashier() {
  const [cart, setCart] = useState<CartItem[]>([])
  const nextKey = useRef(1)
  const total = sumPrices(cart)

  function addService(s: Service) {
    const key = nextKey.current++
    setCart((prev) => [...prev, { key, name: s.name, price: s.price }])
  }

  function removeItem(key: number) {
    setCart((prev) => prev.filter((item) => item.key !== key))
  }

  return (
    <>
      <PageHeader title="Kasir" subtitle="Ketuk layanan untuk menambah" />
      <div className="px-4 pb-44">
        <div className="grid grid-cols-2 gap-3">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              onClick={() => addService(s)}
              className="min-h-[72px] rounded-2xl bg-white p-3 text-left active:bg-neutral-200"
            >
              <span className="block text-sm font-semibold">{s.name}</span>
              <span className="block text-sm text-neutral-500">{formatRupiah(s.price)}</span>
            </button>
          ))}
        </div>
        <button
          disabled
          className="mt-3 h-12 w-full rounded-2xl border-2 border-dashed border-neutral-300 text-sm font-medium text-neutral-400"
        >
          + Layanan Custom (segera)
        </button>

        <h2 className="pb-2 pt-5 text-sm font-semibold text-neutral-600">
          Keranjang {cart.length > 0 && `(${cart.length})`}
        </h2>
        {cart.length === 0 ? (
          <EmptyState text="Belum ada layanan dipilih." />
        ) : (
          <ul className="space-y-2">
            {cart.map((item) => (
              <li
                key={item.key}
                className="flex items-center justify-between rounded-2xl bg-white py-2 pl-4 pr-2"
              >
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-sm text-neutral-500">{formatRupiah(item.price)}</p>
                </div>
                <button
                  onClick={() => removeItem(item.key)}
                  aria-label={`Hapus ${item.name}`}
                  className="h-12 w-12 rounded-xl text-lg text-neutral-400 active:bg-neutral-100"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Bar total + simpan, menempel di atas bottom nav */}
      <div className="fixed inset-x-0 bottom-16 z-10 border-t border-neutral-200 bg-white p-4">
        <div className="mx-auto max-w-md">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-neutral-500">Total</span>
            <span className="text-xl font-bold">{formatRupiah(total)}</span>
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