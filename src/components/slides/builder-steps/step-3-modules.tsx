'use client'

import { useTranslation } from 'react-i18next'
import { BuilderOption } from '@/ui'
import { useBuilder } from '@/providers'

export function Step3Modules() {
  const { t } = useTranslation()
  const { scope, addons, setAddons, setPlan, setStep } = useBuilder()
  const hasType = Boolean(scope.objective)
  const authIsFree = scope.objective === 'Site'

  return (
    <div className="xs:gap-3 flex flex-col gap-2 lg:gap-3">
      <div className="grid grid-cols-2 gap-2 lg:gap-4">
        <div className="flex flex-col gap-1.5">
          <h4 className="font-koho text-foreground xs:text-xl text-lg lowercase lg:text-xl">
            {t('slides.builder.step1.site_modules_title')}
          </h4>
          <div className="flex flex-col gap-1.5">
            <BuilderOption
              title={t('slides.builder.step1.addons.payments.title')}
              description={t('slides.builder.step1.addons.payments.desc')}
              badge={hasType ? t('slides.builder.step1.locked_badge') : undefined}
              isActive={addons.payments}
              locked={hasType}
              disabled={!hasType}
              type="checkbox"
              onClick={() => {}}
            />
            <BuilderOption
              title={t('slides.builder.step1.addons.auth.title')}
              description={t('slides.builder.step1.addons.auth.desc')}
              badge={hasType && !authIsFree ? t('slides.builder.step1.locked_badge') : undefined}
              isActive={addons.auth}
              locked={hasType && !authIsFree}
              disabled={!hasType}
              type="checkbox"
              onClick={() => {
                if (!hasType || !authIsFree) return
                setAddons((prev) => ({ ...prev, auth: !prev.auth }))
              }}
            />
            <BuilderOption
              title={t('slides.builder.step1.addons.seo.title')}
              description={t('slides.builder.step1.addons.seo.desc')}
              isActive={addons.seo}
              type="checkbox"
              onClick={() => setAddons((prev) => ({ ...prev, seo: !prev.seo }))}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h4 className="font-koho text-foreground xs:text-xl text-lg lowercase lg:text-xl">
            {t('slides.builder.step1.panel_title')}
          </h4>
          <div className="flex flex-col gap-1.5">
            <BuilderOption
              title={t('slides.builder.step1.addons.social.title')}
              description={t('slides.builder.step1.addons.social.desc')}
              badge={t('slides.builder.step1.included_badge')}
              isActive
              locked
              type="checkbox"
              onClick={() => {}}
            />
            {(['shipping', 'expiry'] as const).map((addon) => (
              <BuilderOption
                key={addon}
                title={t(`slides.builder.step1.addons.${addon}.title`)}
                description={t(`slides.builder.step1.addons.${addon}.desc`)}
                badge={t('slides.builder.step1.new_badge')}
                isActive={addons[addon]}
                type="checkbox"
                onClick={() => setAddons((prev) => ({ ...prev, [addon]: !prev[addon] }))}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="xs:mt-4 mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => {
            setPlan('scale')
            setStep(4)
          }}
          className="border-accent text-accent hover:bg-accent/5 xs:px-6 xs:py-3 border px-4 py-2 text-center font-mono text-[10px] leading-tight tracking-wide uppercase transition-colors lg:px-6 lg:py-3 lg:text-xs"
        >
          {t('slides.builder.choice.scale.cta')}
        </button>
      </div>
    </div>
  )
}
