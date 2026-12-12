import { formatRupiah } from '../lib/money'
import type { Transaction } from '../types'

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
}

interface Props {
  transactions: Transaction[]
  onDelete?: (t: Transaction) => void
}

export default function TransactionList({ transactions, onDelete }: Props) {
  return (
    <ul className="space-y-2">
      {transactions.map((t) => (
        <li key={t.id} className="flex items-start justify-between rounded-2xl bg-white py-3 pl-4 pr-2">
          <div className="min-w-0">
            <p className="text-xs text-neutral-400">
              {formatTime(t.createdAt)} · {t.id}
            </p>
            <p className="mt-0.5 text-sm font-semibold">{t.items.map((i) => i.name).join(', ')}</p>
            <p className="text-sm text-neutral-500">{formatRupiah(t.total)}</p>
          </div>
          {onDelete && (
            <button
              onClick={() => onDelete(t)}
              aria-label={`Hapus transaksi ${t.id}`}
              className="h-12 w-12 shrink-0 rounded-xl text-lg active:bg-neutral-100"
            >
              🗑️
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}