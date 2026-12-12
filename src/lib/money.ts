const fmt = new Intl.NumberFormat('id-ID')

/** 35000 -> "Rp35.000" */
export function formatRupiah(value: number): string {
  const sign = value < 0 ? '-' : ''
  return `${sign}Rp${fmt.format(Math.abs(Math.round(value)))}`
}