import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import ConfirmDialog from '../components/ConfirmDialog'
import CustomServiceDialog from '../components/CustomServiceDialog'
import TransactionList from '../components/TransactionList'
import { SERVICES } from '../constants/services'
import { formatRupiah } from '../lib/money'
import { sumPrices } from '../lib/calc'
import { toDateKey } from '../lib/date'
import {
  createTransaction,
  deleteTransaction,
  getTransactionsByDate,
} from '../db/transactions'
import type { Service, Transaction } from '../types'

interface CartItem {
  key: number
  name: string
  price: number
}

export default function Cashier() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCustom, setShowCustom] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState<Transaction | null>(null)
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null)

  const nextKey = useRef(1)
  const lock = useRef(false) // kunci anti-ganda, langsung aktif sebelum layar sempat berubah
  const timer = useRef<number | undefined>(undefined)

  const total = sumPrices(cart)
  const todayKey = toDateKey()
  const todays = useLiveQuery(() => getTransactionsByDate(todayKey), [todayKey])

  function notify(text: string, error = false) {
    window.clearTimeout(timer.current)
    setMessage({ text, error })
    timer.current = window.setTimeout(() => setMessage(null), 3000)
  }

  function addItem(name: string, price: number) {
    const key = nextKey.current++
    setCart((prev) => [...prev, { key, name, price }])
  }

  function addService(s: Service) {
    addItem(s.name, s.price)
  }

  function removeItem(key: number) {
    setCart((prev) => prev.filter((item) => item.key !== key))
  }

  async function handleSave() {
    if (lock.current || cart.length === 0) return
    lock.current = true
    setSaving(true)
    try {
      await createTransaction(cart.map(({ name, price }) => ({ name, price })))
      setCart([])
      notify('Transaksi tersimpan')
    } catch {
      notify('Gagal menyimpan. Coba lagi.', true)
    } finally {
      lock.current = false
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    const id = toDelete.id
    setToDelete(null)
    try {
      await deleteTransaction(id)
      notify('Transaksi dihapus')
    } catch {
      notify('Gagal menghapus.', true)
    }
  }

  return (
    <>
      <PageHeader title="Kasir" subtitle="Ketuk layanan untuk menambah" />

      {message && (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-4">
          <div
            className={`rounded-full px-4 py-2 text-sm font-medium text-white shadow ${
              message.error ? 'bg-red-600' : 'bg-neutral-900'
            }`}
          >
            {message.text}
          </div>
        </div>
      )}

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
          onClick={() => setShowCustom(true)}
          className="mt-3 h-12 w-full rounded-2xl border-2 border-dashed border-neutral-300 text-sm font-medium text-neutral-600 active:bg-neutral-200"
        >
          + Layanan Custom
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

        <h2 className="pb-2 pt-6 text-sm font-semibold text-neutral-600">
          Transaksi Hari Ini {todays && todays.length > 0 && `(${todays.length})`}
        </h2>
        {todays && todays.length === 0 && <EmptyState text="Belum ada transaksi hari ini." />}
        {todays && todays.length > 0 && (
          <TransactionList transactions={todays} onDelete={setToDelete} />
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
            onClick={handleSave}
            disabled={cart.length === 0 || saving}
            className="h-12 w-full rounded-2xl bg-neutral-900 font-semibold text-white disabled:bg-neutral-300"
          >
            {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
          </button>
        </div>
      </div>

      {showCustom && (
        <CustomServiceDialog
          onAdd={(name, price) => {
            addItem(name, price)
            setShowCustom(false)
          }}
          onCancel={() => setShowCustom(false)}
        />
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Hapus transaksi?"
        message={
          toDelete
            ? `${toDelete.id} (${formatRupiah(toDelete.total)}) akan dihapus permanen dan tidak bisa dikembalikan.`
            : ''
        }
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}