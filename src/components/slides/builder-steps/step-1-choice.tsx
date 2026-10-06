'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBuilder } from '@/providers'
import { ExampleModelsModal } from './example-models'

function ChoiceButton({
  title,
  description,
  onClick,
  accent = true,
}: {
  title: string
  description: string
  onClick: () => void
  accent?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full flex-col items-center gap-1 border px-8 py-4 text-center transition-colors ${
        accent
          ? 'border-accent/40 hover:border-accent hover:bg-accent/5'
          : 'border-border hover:border-foreground/40 hover:bg-foreground/5'
      }`}
    >
      <span
        className={`font-mono text-sm font-bold tracking-widest uppercase lg:text-base ${
          accent ? 'text-accent' : 'text-foreground/80'
        }`}
      >
        {title}
      </span>
      <span
        className={`font-mono text-[10px] lowercase lg:text-xs ${
          accent ? 'text-muted-foreground' : 'text-muted-foreground/80'
        }`}
      >
        {description}
      </span>
    </button>
  )
}

export function Step1Choice() {
  const { t } = useTranslation()
  const { setStep, setHasOwnSite } = useBuilder()
  const [isExamplesOpen, setIsExamplesOpen] = useState(false)

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 text-center">
      <h4 className="font-koho text-foreground text-xl lowercase lg:text-2xl">
        {t('slides.builder.choice.title')}
      </h4>
      <div className="flex flex-col gap-4">
        <ChoiceButton
          title={t('slides.builder.choice.know.title')}
          description={t('slides.builder.choice.know.desc')}
          onClick={() => setStep(3)}
        />
        <ChoiceButton
          title={t('slides.builder.choice.help.title')}
          description={t('slides.builder.choice.help.desc')}
          onClick={() => setStep(2)}
        />
        <ChoiceButton
          title={t('slides.builder.choice.ownSite.title')}
          description={t('slides.builder.choice.ownSite.desc')}
          onClick={() => {
            setHasOwnSite(true)
            setStep(4)
          }}
          accent={false}
        />
      </div>

      <button
        type="button"
        onClick={() => setIsExamplesOpen(true)}
        className="text-muted-foreground hover:text-accent font-mono text-[10px] tracking-widest uppercase underline underline-offset-8 transition-colors"
      >
        {t('slides.builder.choice.examples')}
      </button>

      <ExampleModelsModal isOpen={isExamplesOpen} onClose={() => setIsExamplesOpen(false)} />
    </div>
  )
}
