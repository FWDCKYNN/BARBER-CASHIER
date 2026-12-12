import { db } from './database'
import type { Settings } from '../types'

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  shopName: 'BarberPOS',
  openingBalance: 0,
}

export async function getSettings(): Promise<Settings> {
  return (await db.settings.get('app')) ?? DEFAULT_SETTINGS
}

export async function saveSettings(values: Pick<Settings, 'shopName' | 'openingBalance'>): Promise<Settings> {
  const shopName = values.shopName.trim() || 'BarberPOS'
  if (!Number.isSafeInteger(values.openingBalance) || values.openingBalance < 0) {
    throw new Error('Saldo awal tidak valid')
  }
  const settings: Settings = { id: 'app', shopName, openingBalance: values.openingBalance }
  await db.settings.put(settings)
  return settings
}
