import type { Quiz, QuizOption } from '../../types/content'

export type Answers = Record<string, QuizOption['id'] | undefined>

export interface QuizScore {
  correct: number
  total: number
  /** 0–100, tam sayıya yuvarlanmış */
  percent: number
}

export function scoreQuiz(quiz: Quiz, answers: Answers): QuizScore {
  const total = quiz.questions.length
  const correct = quiz.questions.filter((q) => answers[q.id] === q.correctOptionId).length
  return { correct, total, percent: total === 0 ? 0 : Math.round((correct / total) * 100) }
}

/** Sonuç ekranındaki sade, puan odaklı olmayan geri bildirim cümlesi. */
export function resultMessage(score: QuizScore): string {
  const ratio = score.total === 0 ? 0 : score.correct / score.total
  if (ratio === 1) return 'Konuya hâkimsin. Bir sonraki okumada daha da derinleşebilirsin.'
  if (ratio >= 0.6) return 'Güzel bir sonuç. Kaçırdığın noktalara aşağıdan göz atabilirsin.'
  return 'Makaleye yeniden dönmek, bilgileri pekiştirmenin en iyi yolu.'
}

/** İlerleme çubuğu: mevcut soru sırası / toplam (referans: “Soru 3 / 5”) */
export function progressRatio(index: number, total: number): number {
  if (total <= 0) return 0
  return Math.min(1, Math.max(0, (index + 1) / total))
}
