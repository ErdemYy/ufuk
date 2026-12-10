import { motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import type { Article, Quiz } from '../../types/content'
import { CheckIcon, CloseIcon } from '../../components/icons'
import { resultMessage, scoreQuiz, type Answers } from './quizLogic'

interface Props {
  quiz: Quiz
  answers: Answers
  article: Article
  onRestart: () => void
}

/** Sade sonuç ekranı: puan, kısa geri bildirim ve açıklamalı cevap özeti. */
export function QuizResult({ quiz, answers, article, onRestart }: Props) {
  const score = scoreQuiz(quiz, answers)
  const headingRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => headingRef.current?.focus(), [])

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 0.61, 0.36, 1] }}
      aria-labelledby="sonuc-baslik"
      className="px-[22px] pt-4 pb-[calc(32px+var(--ufuk-safe-bottom))]"
    >
      <div className="rounded-[22px] bg-highlight px-6 pt-7 pb-6 text-center">
        <p className="font-sans text-[12.5px] font-semibold tracking-[0.08em] text-bronze-text uppercase">Test tamamlandı</p>
        <h2 id="sonuc-baslik" ref={headingRef} tabIndex={-1} className="mt-3 text-[30px] leading-tight font-[600] outline-none">
          {score.total} sorudan {score.correct} doğru
        </h2>
        <div
          className="mx-auto mt-5 h-[9px] max-w-[260px] overflow-hidden rounded-full bg-track"
          role="img"
          aria-label={`Başarı oranı yüzde ${score.percent}`}
        >
          <motion.div
            className="h-full rounded-full bg-accent"
            initial={{ width: 0 }}
            animate={{ width: `${score.percent}%` }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 0.61, 0.36, 1] }}
          />
        </div>
        <p className="mx-auto mt-4 max-w-[320px] text-[15.5px] leading-relaxed text-ink-body">{resultMessage(score)}</p>
      </div>

      <h3 className="mt-8 text-[20px] font-[600]">Cevapların</h3>
      <ol className="mt-3 space-y-3">
        {quiz.questions.map((q, i) => {
          const given = answers[q.id]
          const ok = given === q.correctOptionId
          const correct = q.options.find((o) => o.id === q.correctOptionId)
          const chosen = q.options.find((o) => o.id === given)
          return (
            <li key={q.id} className="rounded-[16px] border border-line-soft bg-surface px-5 py-4">
              <p className="flex items-start gap-3">
                <span
                  className={`mt-[2px] inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    ok ? 'bg-[#a77b51] text-on-bronze' : 'bg-sand text-ink-soft'
                  }`}
                >
                  {ok ? <CheckIcon size={14} strokeWidth={2.2} /> : <CloseIcon size={13} strokeWidth={2.2} />}
                  <span className="ufuk-sr-only">{ok ? 'Doğru' : 'Yanlış'}</span>
                </span>
                <span className="ufuk-serif text-[16.5px] leading-snug font-[600] text-ink">
                  {i + 1}. {q.prompt}
                </span>
              </p>
              <div className="mt-2 pl-9 text-[14.5px] leading-relaxed text-ink-soft">
                {!ok && chosen && (
                  <p>
                    Senin cevabın: {chosen.id} — {chosen.text}
                  </p>
                )}
                <p className="text-ink-body">
                  Doğru cevap: {correct?.id} — {correct?.text}
                </p>
                <p className="mt-1">{q.explanation}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onRestart}
          className="ufuk-button-primary ufuk-pressable h-[52px] flex-1 rounded-full ufuk-serif text-[18px] font-[500]"
        >
          Testi yeniden çöz
        </button>
        <Link
          to={`/makale/${article.slug}`}
          className="ufuk-pressable inline-flex h-[52px] flex-1 items-center justify-center rounded-full border border-line bg-surface ufuk-serif text-[18px] font-[500] text-ink hover:border-line-strong"
        >
          Makaleye dön
        </Link>
      </div>
    </motion.section>
  )
}
