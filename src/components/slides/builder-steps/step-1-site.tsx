'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IncludedCard } from '@/ui'
import { useBuilder, OBJECTIVES, PAGE_SIZES } from '@/providers'
import { QuizModal } from './quiz-modal'

export function Step1Site() {
  const { t } = useTranslation()
  const { scope, setScope, selectObjective } = useBuilder()
  const [isQuizOpen, setIsQuizOpen] = useState(false)

  return (
    <div className="xs:gap-2 flex flex-col gap-1.5 lg:gap-3">
      <IncludedCard />

      <div className="flex flex-col gap-1.5">
        <h4 className="font-koho text-foreground xs:text-xl text-lg lowercase lg:text-xl">
          {t('slides.builder.step1.site_info_title')}
        </h4>

        <div className="flex flex-col gap-1">
          <label className="text-muted-foreground font-mono text-[9px] uppercase lg:text-[10px]">
            {t('slides.builder.step1.objective_label')}
          </label>
          <div className="grid grid-cols-3 gap-1.5 lg:gap-2">
            {OBJECTIVES.map((obj) => (
              <button
                key={obj}
                type="button"
                onClick={() => selectObjective(obj)}
                className={`border p-2.5 font-mono text-[9px] uppercase transition-colors sm:text-[10px] lg:p-3 lg:text-[10px] ${
                  scope.objective === obj
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border text-muted-foreground hover:border-accent/50'
                }`}
              >
                {t(`slides.builder.step1.objectives.${obj}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-muted-foreground font-mono text-[9px] uppercase lg:text-[10px]">
            {t('slides.builder.step1.page_size_label')}
          </label>
          <div className="grid grid-cols-3 gap-1.5 lg:gap-2">
            {PAGE_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setScope((prev) => ({ ...prev, pageSize: size }))}
                className={`border p-2.5 font-mono text-[9px] uppercase transition-colors sm:text-[10px] lg:p-3 lg:text-[10px] ${
                  scope.pageSize === size
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-border text-muted-foreground hover:border-accent/50'
                }`}
              >
                {t(`slides.builder.step1.page_sizes.${size}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="xs:mt-4 mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => setIsQuizOpen(true)}
          className="border-accent text-accent hover:bg-accent/5 xs:px-6 xs:py-3 border px-4 py-2 text-center font-mono text-[10px] leading-tight tracking-wide uppercase transition-colors lg:px-6 lg:py-3 lg:text-xs"
        >
          {t('slides.builder.choice.help.title')}
        </button>
      </div>

      <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} />
    </div>
  )
}
