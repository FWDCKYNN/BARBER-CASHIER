import { useState } from 'react'
import type { TabId } from './types'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import Cashier from './pages/Cashier'
import Expenses from './pages/Expenses'
import Reports from './pages/Reports'

export default function App() {
  const [tab, setTab] = useState<TabId>('cashier') // Kasir = halaman utama

  return (
    <div className="mx-auto min-h-full max-w-md pb-20">
      {tab === 'home' && <Home />}
      {/* Kasir tetap aktif di belakang agar keranjang tidak hilang saat pindah menu */}
      <div hidden={tab !== 'cashier'}>
        <Cashier />
      </div>
      {tab === 'expenses' && <Expenses />}
      {tab === 'reports' && <Reports />}
      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}