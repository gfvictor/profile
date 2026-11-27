'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ModalShell } from '@/ui'
import { useBuilder, type Addons, type QuizAnswer } from '@/providers'
import { ExampleModelsModal } from './example-models'

function QuizOption({
  title,
  description,
  onClick,
}: {
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="border-accent/40 hover:border-accent hover:bg-accent/5 flex w-full flex-col gap-1 border p-3 text-left transition-colors lg:p-4"
    >
      <span className="text-foreground font-mono text-sm tracking-wider uppercase sm:text-base">
        {title}
      </span>
      <span className="text-muted-foreground font-mono text-xs lowercase opacity-80 sm:text-sm">
        {description}
      </span>
    </button>
  )
}

const QUESTIONS: {
  key: 'q1' | 'q2' | 'q3'
  answers: Record<'a' | 'b' | 'c', QuizAnswer>
}[] = [
  {
    key: 'q1',
    answers: {
      a: { objective: 'Site', pageSize: 'medium' },
      b: { objective: 'Web App', pageSize: 'medium', addons: { auth: true } },
      c: { objective: 'Loja Virtual', pageSize: 'large', addons: { auth: true, payments: true } },
    },
  },
  {
    key: 'q2',
    answers: {
      a: {},
      b: { addons: { seo: true } },
      c: { addons: { seo: true } },
    },
  },
  {
    key: 'q3',
    answers: {
      a: {},
      b: { addons: { auth: true } },
      c: { recommendScale: true },
    },
  },
]

function computeResult(answers: QuizAnswer[]) {
  const needsIntegration = answers.some((a) => a.recommendScale)
  const objective = answers.find((a) => a.objective)?.objective || 'Site'
  const pageSize = answers.find((a) => a.pageSize)?.pageSize || 'medium'
  const rawAddons = answers.reduce(
    (acc, a) => ({
      auth: acc.auth || !!a.addons?.auth,
      payments: acc.payments || !!a.addons?.payments,
      seo: acc.seo || !!a.addons?.seo,
    }),
    { auth: false, payments: false, seo: false },
  )
  const isLandingPage = objective === 'Site'
  const addons: Addons = {
    auth: isLandingPage ? false : rawAddons.auth,
    payments: isLandingPage ? false : rawAddons.payments,
    seo: rawAddons.seo,
    shipping: false,
    expiry: false,
  }

  return { needsIntegration, objective, pageSize, addons }
}

export function QuizModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { quiz, setQuiz, resetQuiz, applyQuizRecommendation, setPlan, setStep } = useBuilder()
  const { questionIndex, answers, showResult } = quiz
  const [isExamplesOpen, setIsExamplesOpen] = useState(false)

  const handleClose = () => {
    resetQuiz()
    onClose()
  }

  const question = QUESTIONS[questionIndex]

  const handleAnswer = (answer: QuizAnswer) => {
    const nextAnswers = [...answers.slice(0, questionIndex), answer]

    if (questionIndex < QUESTIONS.length - 1) {
      setQuiz({ questionIndex: questionIndex + 1, answers: nextAnswers, showResult: false })
    } else {
      setQuiz({ questionIndex, answers: nextAnswers, showResult: true })
    }
  }

  const goBack = () => {
    if (showResult) {
      setQuiz({ ...quiz, showResult: false })
      return
    }
    if (questionIndex === 0) {
      handleClose()
      return
    }
    setQuiz({ ...quiz, questionIndex: questionIndex - 1 })
  }

  const result = computeResult(answers)

  const acceptRecommendation = () => {
    applyQuizRecommendation(result.objective, result.pageSize, result.addons)
    handleClose()
  }

  const acceptScale = () => {
    setPlan('scale')
    setStep(4)
    handleClose()
  }

  const activeModules = (['auth', 'payments', 'seo'] as const).filter((key) => result.addons[key])

  return (
    <ModalShell isOpen={isOpen} onClose={handleClose}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="border-accent/30 bg-background relative z-10 flex h-[min(620px,85vh)] w-full max-w-md flex-col border shadow-2xl"
      >
        <div className="border-accent/30 flex items-center justify-between border-b p-4">
          <h2 className="text-accent font-mono text-sm font-bold tracking-widest uppercase">
            {t('slides.builder.choice.help.title')}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="border-accent/30 bg-accent/5 text-accent hover:bg-accent hover:text-background flex h-8 w-8 shrink-0 items-center justify-center border transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto p-5">
          <AnimatePresence mode="wait">
            {showResult ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="flex h-full flex-col items-center justify-center gap-3 text-center"
              >
                <span className="text-muted-foreground font-mono text-[10px] tracking-widest uppercase lg:text-xs">
                  {t('slides.builder.quiz.recommendation_title')}
                </span>

                <div className="flex items-center justify-center gap-6">
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-muted-foreground font-mono text-[8px] tracking-widest uppercase lg:text-[9px]">
                      {t('slides.builder.quiz.summary_site')}
                    </span>
                    <span className="text-accent font-koho text-xl lowercase lg:text-2xl">
                      {t(`slides.builder.step1.objectives.${result.objective}`)}
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <span className="text-muted-foreground font-mono text-[8px] tracking-widest uppercase lg:text-[9px]">
                      {t('slides.builder.quiz.summary_page_size')}
                    </span>
                    <span className="text-accent font-koho text-xl lowercase lg:text-2xl">
                      {t(`slides.builder.step1.page_sizes.${result.pageSize}`)}
                    </span>
                  </div>
                </div>

                <div className="border-border/60 mt-1 flex flex-col items-center gap-1.5 border-t pt-3">
                  <span className="text-muted-foreground font-mono text-[9px] tracking-widest uppercase lg:text-[10px]">
                    {t('slides.builder.quiz.summary_modules')}{' '}
                    <span className="text-accent">
                      {activeModules.length > 0
                        ? activeModules
                            .map((key) => t(`slides.builder.step1.addons.${key}.title`))
                            .join(', ')
                        : t('slides.builder.quiz.summary_no_modules')}
                    </span>
                  </span>
                </div>

                {result.needsIntegration && (
                  <div className="border-accent/50 bg-accent/5 mt-1 max-w-xs border-l-2 px-2 py-1 text-left">
                    <span className="text-muted-foreground block font-mono text-[9px] leading-relaxed lowercase">
                      {t('slides.builder.quiz.scale.desc')}
                    </span>
                  </div>
                )}

                <div className="mt-4 flex flex-col items-center gap-4">
                  <button
                    onClick={acceptRecommendation}
                    className="border-accent text-accent hover:bg-accent hover:text-background border px-6 py-2 font-mono text-xs font-bold tracking-widest uppercase transition-colors"
                  >
                    {t('slides.builder.quiz.accept')}
                  </button>
                  {result.needsIntegration && (
                    <button
                      onClick={acceptScale}
                      className="border-border text-muted-foreground hover:border-foreground/50 hover:text-foreground border px-6 py-2 font-mono text-[10px] tracking-widest uppercase transition-colors"
                    >
                      {t('slides.builder.quiz.scale.cta')}
                    </button>
                  )}
                  <button
                    onClick={handleClose}
                    className="border-border text-muted-foreground hover:border-foreground/50 hover:text-foreground border px-6 py-2 font-mono text-[10px] tracking-widest uppercase transition-colors"
                  >
                    {t('slides.builder.quiz.manual')}
                  </button>
                  <button
                    onClick={() => setIsExamplesOpen(true)}
                    className="text-muted-foreground hover:text-accent mt-4 font-mono text-[10px] tracking-widest uppercase underline underline-offset-8 transition-colors"
                  >
                    {t('slides.builder.choice.examples')}
                  </button>
                </div>

                <button
                  onClick={goBack}
                  className="text-muted-foreground/60 hover:text-foreground mt-6 font-mono text-xs tracking-widest uppercase transition-colors"
                >
                  {t('slides.builder.quiz.back')}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key={question.key}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-1 flex-col gap-4"
              >
                <span className="text-muted-foreground font-mono text-[9px] tracking-widest uppercase lg:text-[10px]">
                  {t('slides.builder.quiz.progress')} {questionIndex + 1}{' '}
                  {t('slides.builder.quiz.of')} {QUESTIONS.length}
                </span>
                <h4 className="font-koho text-foreground text-xl lowercase lg:text-2xl">
                  {t(`slides.builder.quiz.${question.key}.title`)}
                </h4>
                <div className="flex flex-col gap-3 lg:gap-4">
                  {(['a', 'b', 'c'] as const).map((key) => (
                    <QuizOption
                      key={key}
                      title={t(`slides.builder.quiz.${question.key}.${key}.title`)}
                      description={t(`slides.builder.quiz.${question.key}.${key}.desc`)}
                      onClick={() => handleAnswer(question.answers[key])}
                    />
                  ))}
                </div>

                <button
                  onClick={goBack}
                  className="text-muted-foreground hover:text-foreground mt-8 self-center font-mono text-xs tracking-widest uppercase transition-colors"
                >
                  {t('slides.builder.quiz.back')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <ExampleModelsModal isOpen={isExamplesOpen} onClose={() => setIsExamplesOpen(false)} />
    </ModalShell>
  )
}
