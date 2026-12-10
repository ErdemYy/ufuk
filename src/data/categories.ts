import type { Category, CategoryId } from '../types/content'

export const categories: Category[] = [
  {
    id: 'bilim',
    name: 'Bilim',
    icon: 'atom',
    description: 'Evrenden hücreye, doğayı anlamaya çalışan sorular.',
    featuredOnHome: true,
  },
  {
    id: 'yapay-zeka',
    name: 'Yapay Zekâ',
    icon: 'chip',
    description: 'Öğrenen makinelerin nasıl çalıştığı ve sınırları.',
    featuredOnHome: true,
  },
  {
    id: 'psikoloji',
    name: 'Psikoloji',
    icon: 'brain',
    description: 'Zihin, davranış ve iyi oluş üzerine araştırmalar.',
    featuredOnHome: true,
  },
  {
    id: 'tarih',
    name: 'Tarih',
    icon: 'columns',
    description: 'Bugünü biçimlendiren uygarlıklar ve fikirler.',
    featuredOnHome: true,
  },
  {
    id: 'teknoloji',
    name: 'Teknoloji',
    icon: 'circuit',
    description: 'Araçların, ağların ve icatların hikâyesi.',
    featuredOnHome: false,
  },
]

const byId = new Map(categories.map((c) => [c.id, c]))

export function getCategory(id: CategoryId): Category {
  const c = byId.get(id)
  if (!c) throw new Error(`Bilinmeyen kategori: ${id}`)
  return c
}

export function isCategoryId(value: string | undefined): value is CategoryId {
  return value !== undefined && byId.has(value as CategoryId)
}
