import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import type { QuizQuestion } from '../../content/types'
import type { QuizAnswer, QuizAttempt } from '../../data/db'
import { CheckIcon, CloseIcon } from '../../components/icons'
import { DISPLAY_LETTERS, resultMessage, score } from './quizEngine'

interface Props {
  attempt: QuizAttempt
  questions: QuizQuestion[]
  answers: QuizAnswer[]
  target: { mode: string; back: string }
  onRestart: () => void
}

/** Sade sonuç ekranı: doğru/yanlış sayısı, oran ve açıklamalı cevap özeti. */
export function QuizResult({ attempt, questions, answers, target, onRestart }: Props) {
  const byQ = new Map(answers.map((a) => [a.questionId, a]))
  const correct = answers.filter((a) => a.correct).length
  const s = score(correct, questions.length)
  const wrong = questions.length - correct
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])
  const letter = (q: QuizQuestion, id: string | undefined) => {
    const order = attempt.optionOrder[q.id] ?? q.options.map((o) => o.id)
    const i = order.indexOf(id as never)
    return i >= 0 ? DISPLAY_LETTERS[i] : '?'
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
      aria-labelledby="sonuc-baslik"
      className="px-[22px] pt-4 pb-[calc(32px+var(--ufuk-safe-bottom))]"
    >
      <div className="rounded-[22px] bg-highlight px-6 pt-7 pb-6 text-center">
        <p className="font-sans text-[12.5px] font-semibold tracking-[0.08em] text-bronze-text uppercase">{attempt.title}</p>
        <h2 id="sonuc-baslik" ref={headingRef} tabIndex={-1} className="mt-3 text-[30px] leading-tight font-[600] outline-none">
          {s.total} sorudan {s.correct} doğru
        </h2>
        <p className="mt-1 text-[14.5px] text-ink-soft">
          {wrong} yanlış · başarı oranı %{s.percent}
        </p>
        <div className="mx-auto mt-4 h-[9px] max-w-[260px] overflow-hidden rounded-full bg-track" aria-hidden="true">
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${s.percent}%` }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 0.61, 0.36, 1] }}
          />
        </div>
        <p className="mx-auto mt-4 max-w-[320px] text-[15.5px] leading-relaxed text-ink-body">{resultMessage(s)}</p>
      </div>

      <h3 className="mt-8 text-[20px] font-[600]">Cevapların</h3>
      <ol className="mt-3 space-y-3">
        {questions.map((q, i) => {
          const a = byQ.get(q.id)
          const ok = Boolean(a?.correct)
          const right = q.options.find((o) => o.id === q.correctOptionId)
          const chosen = q.options.find((o) => o.id === a?.selectedOptionId)
          return (
            <li key={q.id} className="rounded-[16px] border border-line-soft bg-surface px-5 py-4">
              <p className="flex items-start gap-3">
                <span className={`mt-[2px] inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${ok ? 'bg-[#a77b51] text-on-bronze' : 'bg-sand text-ink-soft'}`}>
                  {ok ? <CheckIcon size={14} strokeWidth={2.2} /> : <CloseIcon size={13} strokeWidth={2.2} />}
                  <span className="ufuk-sr-only">{ok ? 'Doğru' : a ? 'Yanlış' : 'Cevaplanmadı'}</span>
                </span>
                <span className="ufuk-serif text-[16.5px] leading-snug font-[600] text-ink">
                  {i + 1}. {q.question}
                </span>
              </p>
              <div className="mt-2 pl-9 text-[14.5px] leading-relaxed text-ink-soft">
                {!ok && chosen && (
                  <p>
                    Senin cevabın: {letter(q, chosen.id)} — {chosen.text}
                  </p>
                )}
                <p className="text-ink-body">
                  Doğru cevap: {letter(q, right?.id)} — {right?.text}
                </p>
                <p className="mt-1">{q.explanation}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onRestart} className="ufuk-button-primary ufuk-pressable ufuk-serif h-[52px] flex-1 rounded-full text-[18px] font-[500]">
          {target.mode === 'makale' ? 'Testi yeniden çöz' : 'Yeni test'}
        </button>
        <Link
          to={target.back}
          className="ufuk-pressable ufuk-serif inline-flex h-[52px] flex-1 items-center justify-center rounded-full border border-line bg-surface text-[18px] font-[500] text-ink hover:border-line-strong"
        >
          {target.mode === 'makale' ? 'Makaleye dön' : 'Geri dön'}
        </Link>
      </div>
      {wrong > 0 && (
        <Link to="/test/tekrar" className="mt-4 block text-center text-[14px] text-bronze-text underline underline-offset-2">
          Yanlışlarını daha sonra “Tekrar testi” ile çalışabilirsin
        </Link>
      )}
    </motion.section>
  )
}
