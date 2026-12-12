import type { TabId } from '../types'

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: 'home', label: 'Beranda', icon: '🏠' },
  { id: 'cashier', label: 'Kasir', icon: '✂️' },
  { id: 'expenses', label: 'Pengeluaran', icon: '💸' },
  { id: 'reports', label: 'Laporan', icon: '📊' },
]

interface Props {
  active: TabId
  onChange: (tab: TabId) => void
}

export default function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)]">
      <ul className="mx-auto flex max-w-md">
        {TABS.map((t) => {
          const isActive = t.id === active
          return (
            <li key={t.id} className="flex-1">
              <button
                onClick={() => onChange(t.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-16 w-full flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                  isActive ? 'text-neutral-900' : 'text-neutral-400'
                }`}
              >
                <span className="text-xl leading-none">{t.icon}</span>
                <span>{t.label}</span>
                <span className={`h-0.5 w-6 rounded ${isActive ? 'bg-accent' : 'bg-transparent'}`} />
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}