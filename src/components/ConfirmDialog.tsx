interface Props {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Hapus',
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white p-5">
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="mt-1 text-sm text-neutral-600">{message}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={onCancel} className="h-12 rounded-xl bg-neutral-100 font-semibold">
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="h-12 rounded-xl bg-red-600 font-semibold text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}