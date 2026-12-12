import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/database'
import { saveSettings } from '../db/settings'
import { createBackup, parseBackup, restoreBackup, type BarberBackup } from '../lib/backup'
import { canInstallApp, installApp, isInstalledApp, subscribeInstallState } from '../lib/pwa'
import { formatRupiah } from '../lib/money'
import MoneyInput from './MoneyInput'
import ConfirmDialog from './ConfirmDialog'

interface Props { open: boolean; onClose: () => void }

export default function SettingsDialog({ open, onClose }: Props) {
  const settings = useLiveQuery(() => db.settings.get('app'))
  const [shopName, setShopName] = useState('BarberPOS')
  const [openingBalance, setOpeningBalance] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [installAvailable, setInstallAvailable] = useState(canInstallApp())
  const [installed, setInstalled] = useState(isInstalledApp())
  const [restoreCandidate, setRestoreCandidate] = useState<BarberBackup | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setShopName(settings?.shopName ?? 'BarberPOS')
    setOpeningBalance(settings ? String(settings.openingBalance || '') : '')
    setMessage('')
  }, [open, settings])

  useEffect(() => subscribeInstallState(() => {
    setInstallAvailable(canInstallApp())
    setInstalled(isInstalledApp())
  }), [])

  if (!open) return null

  async function save() {
    setBusy(true)
    try {
      await saveSettings({ shopName, openingBalance: Number(openingBalance || 0) })
      setMessage('Pengaturan tersimpan.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Gagal menyimpan pengaturan.')
    } finally {
      setBusy(false)
    }
  }

  async function exportJson() {
    setBusy(true)
    try {
      const backup = await createBackup()
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `barber-cashier-backup-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      setMessage('Cadangan JSON berhasil diunduh.')
    } catch {
      setMessage('Gagal membuat cadangan.')
    } finally {
      setBusy(false)
    }
  }

  async function selectBackup(file?: File) {
    if (!file) return
    try {
      setRestoreCandidate(parseBackup(await file.text()))
      setMessage('Periksa konfirmasi untuk mengganti data dengan isi cadangan.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'File cadangan tidak valid.')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function confirmRestore() {
    if (!restoreCandidate) return
    setBusy(true)
    try {
      await restoreBackup(restoreCandidate)
      setRestoreCandidate(null)
      setMessage('Cadangan berhasil dipulihkan.')
    } catch {
      setMessage('Pemulihan gagal. Data lama tetap aman.')
    } finally {
      setBusy(false)
    }
  }

  async function handleInstall() {
    const result = await installApp()
    if (result === 'unavailable') setMessage('Di browser ini, gunakan menu browser lalu pilih Tambahkan ke layar utama.')
    else if (result === 'dismissed') setMessage('Pemasangan dibatalkan.')
  }

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Pengaturan">
        <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Pengaturan</h2>
            <button onClick={onClose} aria-label="Tutup" className="h-10 w-10 rounded-xl text-xl text-neutral-500">×</button>
          </div>
          <label className="mt-4 block text-sm font-medium">Nama barber</label>
          <input value={shopName} onChange={(event) => setShopName(event.target.value)} maxLength={60} className="mt-1 h-12 w-full rounded-xl border border-neutral-200 px-3" />
          <label className="mt-3 block text-sm font-medium">Saldo kas awal</label>
          <div className="mt-1"><MoneyInput value={openingBalance} onChange={setOpeningBalance} placeholder="0" /></div>
          <p className="mt-1 text-xs text-neutral-500">Saldo kas = saldo awal + pemasukan - pengeluaran.</p>
          <button disabled={busy} onClick={save} className="mt-3 h-11 w-full rounded-xl bg-neutral-900 font-semibold text-white disabled:opacity-50">Simpan Pengaturan</button>

          <h3 className="mt-6 border-t border-neutral-100 pt-4 text-sm font-bold">Cadangan Data</h3>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button disabled={busy} onClick={exportJson} className="h-11 rounded-xl border border-neutral-300 text-sm font-medium">Unduh JSON</button>
            <button disabled={busy} onClick={() => fileRef.current?.click()} className="h-11 rounded-xl border border-neutral-300 text-sm font-medium">Pulihkan JSON</button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => void selectBackup(event.target.files?.[0])} />
          <p className="mt-1 text-xs text-neutral-500">File pemulihan akan menggantikan seluruh data lokal saat ini.</p>

          <h3 className="mt-5 border-t border-neutral-100 pt-4 text-sm font-bold">Aplikasi</h3>
          {installed ? <p className="mt-2 text-sm text-emerald-700">Aplikasi sudah terpasang di perangkat ini.</p> : (
            <button onClick={() => void handleInstall()} className="mt-2 h-11 w-full rounded-xl border border-neutral-300 text-sm font-medium">
              {installAvailable ? 'Pasang ke layar utama' : 'Petunjuk pasang ke layar utama'}
            </button>
          )}
          {message && <p role="status" className="mt-3 rounded-xl bg-neutral-100 p-3 text-sm text-neutral-700">{message}</p>}
        </div>
      </div>
      <ConfirmDialog
        open={restoreCandidate !== null}
        title="Pulihkan cadangan?"
        message={restoreCandidate ? `Data lokal akan diganti dengan ${restoreCandidate.transactions.length} transaksi dan ${restoreCandidate.expenses.length} pengeluaran dari cadangan. Saldo awal: ${formatRupiah(restoreCandidate.settings.openingBalance)}.` : ''}
        confirmLabel={busy ? 'Memulihkan...' : 'Ganti Data'}
        onConfirm={() => void confirmRestore()}
        onCancel={() => setRestoreCandidate(null)}
      />
    </>
  )
}
