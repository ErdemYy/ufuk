import type { ContentBlock, Highlight } from '../types/content'

/**
 * Türkçe sessiz okuma hızı için muhafazakâr bir ortalama.
 * Türkçe eklemeli bir dil olduğundan kelime başına düşen bilgi yüksektir;
 * 180 kelime/dk, editoryal okuma için gerçekçi bir alt sınırdır.
 */
export const WORDS_PER_MINUTE = 180

export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/u).length
}

export function readingMinutes(
  summary: string,
  blocks: ContentBlock[],
  highlights: Highlight[] = [],
): number {
  const words =
    countWords(summary) +
    blocks.reduce((sum, b) => sum + countWords(b.text), 0) +
    highlights.reduce((sum, h) => sum + countWords(h.title) + countWords(h.text), 0)
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
