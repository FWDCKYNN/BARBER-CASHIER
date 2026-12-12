import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import PageHeader from '../components/PageHeader'
import EmptyState from '../components/EmptyState'
import MoneyInput from '../components/MoneyInput'
import ConfirmDialog from '../components/ConfirmDialog'
import { deleteExpense, getAllExpenses, saveExpense } from '../db/expenses'
import { formatRupiah } from '../lib/money'
import type { Expense } from '../types'

export default function Expenses() {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [editing, setEditing] = useState<Expense | null>(null)
  const [deleting, setDeleting] = useState<Expense | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const expenses = useLiveQuery(getAllExpenses)

  function startEdit(expense: Expense) {
    setEditing(expense)
    setName(expense.name)
    setAmount(String(expense.amount))
    setNote(expense.note ?? '')
    setMessage('')
  }

  function resetForm() {
    setEditing(null)
    setName('')
    setAmount('')
    setNote('')
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setBusy(true)
    try {
      await saveExpense({ name, amount: Number(amount), note }, editing?.id)
      resetForm()
      setMessage(editing ? 'Pengeluaran diperbarui.' : 'Pengeluaran tersimpan.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal menyimpan pengeluaran.')
    } finally {
      setBusy(false)
    }
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusy(true)
    try {
      await deleteExpense(deleting.id)
      setDeleting(null)
      setMessage('Pengeluaran dihapus.')
    } catch {
      setMessage('Gagal menghapus pengeluaran.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader title="Pengeluaran" subtitle="Catat uang keluar" />
      <div className="space-y-3 px-4">
        <form onSubmit={(event) => void submit(event)} className="space-y-3 rounded-2xl bg-white p-4">
          <h2 className="text-sm font-semibold">{editing ? 'Ubah pengeluaran' : 'Pengeluaran baru'}</h2>
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} placeholder="Nama pengeluaran" className="h-12 w-full rounded-xl border border-neutral-200 px-3" />
          <MoneyInput value={amount} onChange={setAmount} placeholder="Nominal" />
          <input value={note} onChange={(event) => setNote(event.target.value)} maxLength={200} placeholder="Catatan (opsional)" className="h-12 w-full rounded-xl border border-neutral-200 px-3" />
          <button disabled={busy || !name.trim() || !amount} className="h-12 w-full rounded-xl bg-neutral-900 font-semibold text-white disabled:bg-neutral-300">
            {busy ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
          </button>
          {editing && <button type="button" onClick={resetForm} className="h-10 w-full rounded-xl bg-neutral-100 font-medium">Batal Ubah</button>}
          {message && <p role="status" className="text-sm text-neutral-600">{message}</p>}
        </form>
        <h2 className="pt-2 text-sm font-semibold text-neutral-600">Riwayat Pengeluaran</h2>
        {!expenses || expenses.length === 0 ? <EmptyState text="Belum ada pengeluaran." /> : (
          <ul className="space-y-2">
            {expenses.map((expense) => (
              <li key={expense.id} className="flex items-start justify-between rounded-2xl bg-white p-3 pl-4">
                <div className="min-w-0">
                  <p className="text-xs text-neutral-400">{new Date(expense.createdAt).toLocaleDateString('id-ID')} · {expense.id}</p>
                  <p className="mt-0.5 text-sm font-semibold">{expense.name}</p>
                  {expense.note && <p className="text-xs text-neutral-500">{expense.note}</p>}
                  <p className="text-sm text-red-700">{formatRupiah(expense.amount)}</p>
                </div>
                <div className="flex shrink-0">
                  <button onClick={() => startEdit(expense)} aria-label={`Ubah ${expense.name}`} className="h-11 rounded-lg px-2 text-xs font-medium text-neutral-600 active:bg-neutral-100">Ubah</button>
                  <button onClick={() => setDeleting(expense)} aria-label={`Hapus ${expense.name}`} className="h-11 w-10 rounded-lg text-lg active:bg-neutral-100">🗑️</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <ConfirmDialog
        open={deleting !== null}
        title="Hapus pengeluaran?"
        message={deleting ? `${deleting.name} (${formatRupiah(deleting.amount)}) akan dihapus permanen.` : ''}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleting(null)}
      />
    </>
  )
}
