import { formatRupiah } from '@/utils/format'

/** Nama paket dari API memakai sufiks kuota (mis. "Freedom Lite 20GB"); judul kartu hanya nama dasarnya. */
export function packageDisplayName(name: string): string {
  return name.replace(/\s*\d+(?:[.,]\d+)?\s*GB$/i, '').trim()
}

/** Harga gaya Stitch tanpa spasi setelah "Rp" (mis. Rp55.000). */
export function formatCatalogPrice(value: number): string {
  return formatRupiah(value).replace(/\u00a0/g, ' ').replace('Rp ', 'Rp')
}
