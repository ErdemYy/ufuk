import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { getArticleByQuizId } from '../../data/articles'
import { BackButton } from '../../components/BackButton'
import { CategoryChip } from '../../components/CategoryChip'
import { ArrowRightIcon, CheckIcon } from '../../components/icons'
import { NotFoundPage } from '../../app/NotFoundPage'
import { progressRatio, type Answers } from './quizLogic'
import { QuizResult } from './QuizResult'

export function QuizPage() {
  const { quizId } = useParams()
  const article = getArticleByQuizId(quizId)
  const quiz = article?.optionalQuiz
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [finished, setFinished] = useState(false)
  const questionRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    // Yeni soruda ekran okuyucular ve klavye için odağı soruya taşı
    if (index > 0) questionRef.current?.focus()
  }, [index])

  if (!article || !quiz) return <NotFoundPage />
  const total = quiz.questions.length
  const question = quiz.questions[index]!
  const selected = answers[question.id]
  const isLast = index === total - 1

  const restart = () => {
    setAnswers({})
    setIndex(0)
    setFinished(false)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col" style={{ paddingTop: 'var(--ufuk-safe-top)' }}>
      <header className="relative flex h-[64px] items-center justify-center px-[10px] pt-[6px]">
        <div className="absolute top-1/2 left-[10px] -translate-y-1/2 pt-[6px]">
          <BackButton fallback={`/makale/${article.slug}`} label="Testten çık" />
        </div>
        <h1 className="text-[23px] font-[600] tracking-[-0.012em]">Kısa Quiz</h1>
      </header>

      {finished ? (
        <QuizResult quiz={quiz} answers={answers} article={article} onRestart={restart} />
      ) : (
        <>
          <div className="mt-[14px] px-[25px]">
            <p className="text-[15px] text-ink-soft" aria-live="polite">
              Soru {index + 1} / {total}
            </p>
            <div
              role="progressbar"
              aria-label="Test ilerlemesi"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={index + 1}
              aria-valuetext={`Soru ${index + 1} / ${total}`}
              className="mt-[13px] h-[9px] overflow-hidden rounded-full bg-track"
            >
              <motion.div
                className="h-full rounded-full bg-[linear-gradient(90deg,#c69e70_0%,#b58859_60%,#a87a4c_100%)]"
                initial={false}
                animate={{ width: `${progressRatio(index, total) * 100}%` }}
                transition={{ duration: 0.4, ease: [0.22, 0.61, 0.36, 1] }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.fieldset
              key={question.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.22, ease: [0.22, 0.61, 0.36, 1] }}
              className="m-0 mt-[34px] min-w-0 border-0 p-0"
            >
              <div className="px-[36px]">
                <CategoryChip category={question.category} className="!h-[41px] !gap-[9px] !pr-[18px] !pl-[14px] !text-[14px]" />
                <legend className="contents">
                  <h2
                    ref={questionRef}
                    tabIndex={-1}
                    className="mt-[18px] text-[27px] leading-[1.18] font-[600] tracking-[-0.012em] outline-none [text-wrap:pretty]"
                  >
                    {question.prompt}
                  </h2>
                </legend>
              </div>

              <div className="mt-[30px] flex flex-col gap-[12px] px-[19px]" role="radiogroup" aria-label="Cevap seçenekleri">
                {question.options.map((o) => {
                  const isSel = selected === o.id
                  return (
                    <label
                      key={o.id}
                      className={`ufuk-pressable relative flex min-h-[60px] cursor-pointer items-center gap-[20px] rounded-[15px] border py-[12px] pr-[50px] pl-[15px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze ${
                        isSel
                          ? 'border-line-strong bg-selected shadow-[0_2px_10px_-4px_rgb(120_85_50/0.25)]'
                          : 'border-line bg-surface hover:border-line-strong/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={o.id}
                        checked={isSel}
                        onChange={() => setAnswers((a) => ({ ...a, [question.id]: o.id }))}
                        className="ufuk-sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full font-sans text-[15px] ${
                          isSel ? 'bg-[#ead6c3] text-ink' : 'bg-sand text-ink'
                        }`}
                      >
                        {o.id}
                      </span>
                      <span className="text-[16px] leading-[1.4] text-ink">{o.text}</span>
                      <AnimatePresence>
                        {isSel && (
                          <motion.span
                            aria-hidden="true"
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.4, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                            className="absolute top-1/2 right-[14px] -mt-[13.5px] inline-flex h-[27px] w-[27px] items-center justify-center rounded-full bg-[#a77b51] text-on-bronze"
                          >
                            <CheckIcon size={16} strokeWidth={2} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </label>
                  )
                })}
              </div>
            </motion.fieldset>
          </AnimatePresence>

          <div className="min-h-[32px] flex-1" />
          <div
            className="sticky bottom-0 bg-[linear-gradient(180deg,rgb(251_245_240/0),var(--ufuk-canvas)_28%)] px-[22px] pt-6"
            style={{ paddingBottom: 'calc(var(--ufuk-safe-bottom) + 50px)' }}
          >
            <button
              type="button"
              disabled={!selected}
              onClick={() => (isLast ? setFinished(true) : setIndex((i) => i + 1))}
              className="ufuk-button-primary ufuk-pressable flex h-[53px] w-full items-center justify-center gap-[12px] rounded-full ufuk-serif text-[20px] font-[500] tracking-[-0.005em] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            >
              {isLast ? 'Sonucu Gör' : 'Devam Et'}
              <ArrowRightIcon size={21} strokeWidth={1.7} />
            </button>
            {!selected && <p className="ufuk-sr-only">Devam etmek için bir cevap seç.</p>}
          </div>
        </>
      )}
    </div>
  )
}
