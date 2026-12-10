import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { getCategory, getEntry, getEntryBySlug, isCategoryId, loadQuestionBank, localDateKey } from '../../content/catalog'
import type { OptionId } from '../../content/core'
import type { QuizQuestion } from '../../content/types'
import { questionsToReview, recordAnswer, saveAttempt, updateAttempt } from '../../data/actions'
import { db, newId, nowIso, type QuizAttempt, type QuizMode } from '../../data/db'
import { useAnswers } from '../../data/hooks'
import { useBusy } from '../../lib/busy'
import { BackButton } from '../../components/BackButton'
import { CategoryChip } from '../../components/CategoryChip'
import { ArrowRightIcon, CheckIcon, CloseIcon } from '../../components/icons'
import { NotFoundPage } from '../../app/NotFoundPage'
import { DISPLAY_LETTERS, isCorrect, progressRatio, randomSeed, selectQuestions, shuffleOptions } from './quizEngine'
import { QuizResult } from './QuizResult'

interface QuizTarget {
  mode: QuizMode
  scope: string
  title: string
  back: string
}

function useQuizTarget(): QuizTarget | null {
  const { pathname } = useLocation()
  const { slug, categoryId } = useParams()
  return useMemo(() => {
    if (pathname.startsWith('/test/makale/')) {
      const e = getEntryBySlug(slug)
      return e ? { mode: 'makale', scope: e.id, title: e.title, back: `/makale/${e.slug}` } : null
    }
    if (pathname.startsWith('/test/kategori/')) {
      return isCategoryId(categoryId)
        ? { mode: 'kategori', scope: categoryId, title: `${getCategory(categoryId).name} testi`, back: `/kategori/${categoryId}` }
        : null
    }
    if (pathname === '/test/gunun-testi') return { mode: 'gunluk', scope: localDateKey(), title: 'Günün testi', back: '/' }
    if (pathname === '/test/karisik') return { mode: 'karisik', scope: 'karisik', title: 'Karışık test', back: '/profil/ogrenme' }
    if (pathname === '/test/tekrar') return { mode: 'tekrar', scope: 'tekrar', title: 'Tekrar testi', back: '/profil/ogrenme' }
    return null
  }, [pathname, slug, categoryId])
}

/** Aynı anda iki oturum açılmasını önler (StrictMode çift efekt, çift dokunma) */
const starting = new Map<string, Promise<QuizAttempt | null>>()

async function startOrResume(t: QuizTarget, bank: QuizQuestion[], fresh: boolean): Promise<QuizAttempt | null> {
  const existing = await db.quizAttempts
    .where('startedAt')
    .above('')
    .filter((a) => a.mode === t.mode && a.scope === t.scope && a.status === 'in-progress')
    .toArray()
  if (!fresh && existing[0]) return existing.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]!
  for (const old of existing) await updateAttempt(old.id, { status: 'abandoned' })
  const seed = randomSeed()
  const review = t.mode === 'tekrar' ? await questionsToReview() : []
  const qs = selectQuestions(bank, t.mode, t.scope, seed, review)
  if (qs.length === 0) return null
  const now = nowIso()
  const attempt: QuizAttempt = {
    id: newId('quiz'),
    mode: t.mode,
    scope: t.scope,
    title: t.title,
    questionIds: qs.map((q) => q.id),
    optionOrder: shuffleOptions(qs, seed, t.mode === 'makale'),
    status: 'in-progress',
    currentIndex: 0,
    startedAt: now,
    updatedAt: now,
  }
  await saveAttempt(attempt)
  return attempt
}

export function QuizPage() {
  const target = useQuizTarget()
  const [bank, setBank] = useState<QuizQuestion[] | null>(null)
  const [attempt, setAttempt] = useState<QuizAttempt | null | undefined>(undefined)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    void loadQuestionBank().then(setBank)
  }, [])

  useEffect(() => {
    if (!target || !bank) return
    let alive = true
    const key = `${target.mode}:${target.scope}:${nonce}`
    let p = starting.get(key)
    if (!p) {
      p = startOrResume(target, bank, nonce > 0)
      starting.set(key, p)
      void p.finally(() => window.setTimeout(() => starting.delete(key), 1000))
    }
    void p.then((a) => alive && setAttempt(a))
    return () => {
      alive = false
    }
  }, [target, bank, nonce])

  if (!target) return <NotFoundPage />
  const restart = () => {
    setAttempt(undefined)
    setNonce((n) => n + 1)
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[560px] flex-col" style={{ paddingTop: 'var(--ufuk-safe-top)' }}>
      <header className="relative flex h-[64px] items-center justify-center px-[10px] pt-[6px]">
        <div className="absolute top-1/2 left-[10px] -translate-y-1/2 pt-[6px]">
          <BackButton fallback={target.back} label="Testten çık" />
        </div>
        <h1 className="text-[23px] font-[600] tracking-[-0.012em]">Kısa Quiz</h1>
      </header>
      {attempt === undefined || !bank ? (
        <p className="mt-10 px-6 text-center text-ink-soft" aria-live="polite">
          Test hazırlanıyor…
        </p>
      ) : attempt === null ? (
        <div className="mx-[22px] mt-8 rounded-[18px] border border-line-soft bg-surface px-6 py-7 text-center">
          <p className="ufuk-serif text-[20px] font-[600]">{target.mode === 'tekrar' ? 'Tekrar edilecek soru yok' : 'Bu test için soru bulunamadı'}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            {target.mode === 'tekrar'
              ? 'Yanlış cevapladığın sorular burada toplanır. Şu an bekleyen bir soru yok.'
              : 'Başka bir test seçebilirsin.'}
          </p>
          <Link to={target.back} className="ufuk-pressable mt-4 inline-flex h-11 items-center rounded-full bg-sand px-5 text-[14.5px] font-medium text-bronze-text">
            Geri dön
          </Link>
        </div>
      ) : (
        <QuizRunner key={attempt.id} attempt={attempt} bank={bank} target={target} onRestart={restart} />
      )}
    </div>
  )
}

function QuizRunner({ attempt: initial, bank, target, onRestart }: { attempt: QuizAttempt; bank: QuizQuestion[]; target: QuizTarget; onRestart: () => void }) {
  const [attempt, setAttempt] = useState(initial)
  const answers = useAnswers(attempt.id)
  const [selected, setSelected] = useState<OptionId | undefined>()
  const questionRef = useRef<HTMLHeadingElement>(null)
  const feedbackRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const byId = useMemo(() => new Map(bank.map((q) => [q.id, q])), [bank])
  const questions = useMemo(() => attempt.questionIds.map((id) => byId.get(id)).filter((q) => q !== undefined), [attempt.questionIds, byId])
  const finished = attempt.status === 'completed'
  useBusy('quiz', !finished)

  const index = Math.min(attempt.currentIndex, questions.length - 1)
  const question = questions[index]
  const answer = answers?.find((a) => a.questionId === question?.id)
  const confirmed = Boolean(answer)
  const total = questions.length
  const isLast = index === total - 1

  useEffect(() => {
    setSelected(undefined)
    if (index > 0) questionRef.current?.focus()
  }, [index])

  useEffect(() => {
    if (!confirmed) return
    // Açıklama, yapışkan düğme çubuğunun altında kalmasın
    const t = window.setTimeout(() => {
      const fb = feedbackRef.current?.getBoundingClientRect()
      const bar = barRef.current?.getBoundingClientRect()
      if (!fb || !bar) return
      const overlap = fb.bottom + 16 - bar.top
      if (overlap > 0) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollBy({ top: overlap, behavior: reduce ? 'auto' : 'smooth' })
      }
    }, 260)
    return () => window.clearTimeout(t)
  }, [confirmed])

  if (answers === undefined) return null
  if (finished || !question) {
    return <QuizResult attempt={attempt} questions={questions} answers={answers} target={target} onRestart={onRestart} />
  }

  const confirm = async () => {
    if (!selected || confirmed) return
    await recordAnswer(
      {
        attemptId: attempt.id,
        questionId: question.id,
        articleId: question.articleId,
        categoryId: question.categoryId,
        selectedOptionId: selected,
        correct: isCorrect(question, selected),
        answeredAt: nowIso(),
      },
      { currentIndex: index },
    )
  }
  const next = async () => {
    if (isLast) {
      const correctCount = answers.filter((a) => a.correct).length
      const patch = { status: 'completed' as const, finishedAt: nowIso(), correctCount }
      await updateAttempt(attempt.id, patch)
      setAttempt({ ...attempt, ...patch })
    } else {
      await updateAttempt(attempt.id, { currentIndex: index + 1 })
      setAttempt({ ...attempt, currentIndex: index + 1 })
    }
  }

  const order = attempt.optionOrder[question.id] ?? question.options.map((o) => o.id)
  const options = order.map((id) => question.options.find((o) => o.id === id)).filter((o) => o !== undefined)
  const wasCorrect = answer?.correct
  const correctIdx = order.indexOf(question.correctOptionId)
  const article = getEntry(question.articleId)

  return (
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
          disabled={confirmed}
        >
          <div className="px-[36px]">
            <CategoryChip category={question.categoryId} className="!h-[41px] !gap-[9px] !pr-[18px] !pl-[14px] !text-[14px]" />
            <legend className="contents">
              <h2 ref={questionRef} tabIndex={-1} className="mt-[18px] text-[27px] leading-[1.18] font-[600] tracking-[-0.012em] outline-none [text-wrap:pretty]">
                {question.question}
              </h2>
            </legend>
          </div>

          <div className="mt-[30px] flex flex-col gap-[12px] px-[19px]" role="radiogroup" aria-label="Cevap seçenekleri">
            {options.map((o, i) => {
              const isSel = (confirmed ? answer?.selectedOptionId : selected) === o.id
              const isRight = confirmed && o.id === question.correctOptionId
              const isWrongPick = confirmed && isSel && !isRight
              return (
                <label
                  key={o.id}
                  className={`ufuk-pressable relative flex min-h-[60px] items-center gap-[20px] rounded-[15px] border py-[12px] pr-[50px] pl-[15px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze ${
                    confirmed ? 'cursor-default' : 'cursor-pointer'
                  } ${
                    isRight
                      ? 'border-[#a77b51] bg-selected'
                      : isWrongPick
                        ? 'border-[#c9a99a] bg-[#f6ebe6]'
                        : isSel
                          ? 'border-line-strong bg-selected shadow-[0_2px_10px_-4px_rgb(120_85_50/0.25)]'
                          : 'border-line bg-surface hover:border-line-strong/60'
                  }`}
                >
                  <input
                    type="radio"
                    name={question.id}
                    value={o.id}
                    checked={isSel}
                    disabled={confirmed}
                    onChange={() => setSelected(o.id)}
                    className="ufuk-sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`inline-flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full font-sans text-[15px] ${isSel || isRight ? 'bg-[#ead6c3] text-ink' : 'bg-sand text-ink'}`}
                  >
                    {DISPLAY_LETTERS[i]}
                  </span>
                  <span className="text-[16px] leading-[1.4] text-ink">
                    {o.text}
                    {isRight && <span className="mt-0.5 block text-[13px] font-medium text-bronze-text">Doğru cevap</span>}
                    {isWrongPick && <span className="mt-0.5 block text-[13px] font-medium text-[#8c4a3a]">Senin cevabın</span>}
                  </span>
                  <AnimatePresence>
                    {(isSel || isRight) && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                        className={`absolute top-1/2 right-[14px] -mt-[13.5px] inline-flex h-[27px] w-[27px] items-center justify-center rounded-full text-on-bronze ${
                          isWrongPick ? 'bg-[#9b5a48]' : 'bg-[#a77b51]'
                        }`}
                      >
                        {isWrongPick ? <CloseIcon size={15} strokeWidth={2.2} /> : <CheckIcon size={16} strokeWidth={2} />}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </label>
              )
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      {confirmed && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          ref={feedbackRef}
          role="status"
          className="mx-[19px] mt-5 rounded-[17px] bg-highlight px-5 py-4"
        >
          <p className="flex items-center gap-2 text-[16px] font-[600] text-ink">
            {wasCorrect ? <CheckIcon size={18} strokeWidth={2} className="text-bronze" /> : <CloseIcon size={17} strokeWidth={2} className="text-[#9b5a48]" />}
            {wasCorrect ? 'Doğru!' : `Yanlış. Doğru cevap: ${DISPLAY_LETTERS[correctIdx] ?? ''}`}
          </p>
          <p className="mt-1.5 text-[15px] leading-relaxed text-ink-body">{question.explanation}</p>
          {article && target.mode !== 'makale' && (
            <Link to={`/makale/${article.slug}`} className="mt-2 inline-block text-[13.5px] text-bronze-text underline underline-offset-2">
              Kaynak makale: {article.title}
            </Link>
          )}
        </motion.div>
      )}

      <div className="min-h-[32px] flex-1" />
      <div
        ref={barRef}
        className="sticky bottom-0 bg-[linear-gradient(180deg,rgb(251_245_240/0),var(--ufuk-canvas)_28%)] px-[22px] pt-6"
        style={{ paddingBottom: 'calc(var(--ufuk-safe-bottom) + 50px)' }}
      >
        <button
          type="button"
          disabled={!confirmed && !selected}
          onClick={() => void (confirmed ? next() : confirm())}
          className="ufuk-button-primary ufuk-pressable ufuk-serif flex h-[53px] w-full items-center justify-center gap-[12px] rounded-full text-[20px] font-[500] tracking-[-0.005em] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
        >
          {!confirmed ? 'Devam Et' : isLast ? 'Sonucu Gör' : 'Sonraki soru'}
          <ArrowRightIcon size={21} strokeWidth={1.7} />
        </button>
        {!confirmed && !selected && <p className="ufuk-sr-only">Devam etmek için bir cevap seç.</p>}
      </div>
    </>
  )
}
