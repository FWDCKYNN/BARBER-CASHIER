/** Jumlahkan harga dari daftar item (rupiah, bilangan bulat) */
export function sumPrices(items: { price: number }[]): number {
  return items.reduce((sum, item) => sum + item.price, 0)
}