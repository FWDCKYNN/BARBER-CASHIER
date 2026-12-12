const fmt = new Intl.NumberFormat('id-ID')

interface Props {
  value: string // hanya digit, contoh "25000"
  onChange: (digits: string) => void
  placeholder?: string
}

/** Input nominal: hanya angka, tampil dengan titik ribuan (25.000) */
export default function MoneyInput({ value, onChange, placeholder = '0' }: Props) {
  const shown = value ? fmt.format(Number(value)) : ''
  return (
    <div className="flex h-12 items-center rounded-xl border border-neutral-200 bg-white px-3 focus-within:border-neutral-900">
      <span className="mr-2 text-neutral-400">Rp</span>
      <input
        inputMode="numeric"
        value={shown}
        placeholder={placeholder}
        onChange={(e) =>
          onChange(e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9))
        }
        className="h-full w-full bg-transparent outline-none"
      />
    </div>
  )
}