import { useState } from 'react'
import MoneyInput from './MoneyInput'

interface Props {
  onAdd: (name: string, price: number) => void
  onCancel: () => void
}

export default function CustomServiceDialog({ onAdd, onCancel }: Props) {
  const [name, setName] = useState('')
  const [digits, setDigits] = useState('')
  const price = Number(digits)
  const valid = name.trim().length > 0 && price > 0

  function submit() {
    if (!valid) return
    onAdd(name.trim(), price)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm space-y-3 rounded-2xl bg-white p-5">
        <h3 className="text-lg font-bold">Layanan Custom</h3>
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 40))}
          placeholder="Nama layanan"
          className="h-12 w-full rounded-xl border border-neutral-200 px-3 outline-none focus:border-neutral-900"
        />
        <MoneyInput value={digits} onChange={setDigits} placeholder="Harga" />
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button onClick={onCancel} className="h-12 rounded-xl bg-neutral-100 font-semibold">
            Batal
          </button>
          <button
            onClick={submit}
            disabled={!valid}
            className="h-12 rounded-xl bg-neutral-900 font-semibold text-white disabled:bg-neutral-300"
          >
            Tambah
          </button>
        </div>
      </div>
    </div>
  )
}