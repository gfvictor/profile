'use client'

import { useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BuilderVisualizer } from '@/ui'
import { useTranslation } from 'react-i18next'
import { sendEmailAction } from '@/actions'
import { useBuilder, type Addons } from '@/providers'

import { Step1Site, Step2Identity, Step3Modules, Step4Contact } from '@/steps'

export type Plan = 'scale' | null

const PAGE_SIZE_BASE: Record<string, { price: number; days: number }> = {
  single: { price: 35000, days: 2 },
  medium: { price: 55000, days: 4 },
  large: { price: 85000, days: 6 },
}

const SOCIAL_BASE = { price: 15000, days: 1 }

const ADDON_COST: Record<keyof Addons, { price: number; days: number }> = {
  auth: { price: 30000, days: 3 },
  payments: { price: 30000, days: 2 },
  seo: { price: 5000, days: 1 },
  shipping: { price: 20000, days: 2 },
  expiry: { price: 15000, days: 1 },
}

export function BuilderSlide() {
  const { t } = useTranslation()
  const { step, setStep, plan, setPlan, addons, scope, contact, status, setStatus } = useBuilder()

  const pegatrouxaRef = useRef<HTMLInputElement>(null)

  const nextStep = () => {
    if (step < 4) setStep(step + 1)
  }
  const prevStep = () => {
    if (step === 1) return
    if (step === 4 && plan === 'scale') {
      setPlan(null)
    }
    setStep(step - 1)
  }

  const submitRequest = async () => {
    if (contact.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(contact.email)) {
        alert('Email inválido / Invalid email')
        return
      }
    }

    setStatus('loading')
    try {
      const formData = new FormData()
      formData.append('name', contact.name)
      formData.append('whatsapp', contact.whatsapp)
      formData.append('email', contact.email)

      const message = `
Novo Projeto (Builder)
----------------------

Tipo de projeto: ${plan === 'scale' ? 'Sob Consulta' : scope.objective || 'N/A'}
Tamanho do site: ${plan === 'scale' ? 'N/A' : scope.pageSize || 'N/A'}

Módulos do site:
- Cadastro: ${addons.auth ? 'Sim' : 'Não'}
- Pagamentos: ${addons.payments ? 'Sim' : 'Não'}
- Visibilidade (SEO): ${addons.seo ? 'Sim' : 'Não'}

Módulos do painel de gestão:
- Divulgação automática: Sim (sempre incluída)
- Despacho de Encomenda: ${addons.shipping ? 'Sim' : 'Não'}
- Controle de Validade: ${addons.expiry ? 'Sim' : 'Não'}

Escopo:
- Cores: ${scope.colors || 'N/A'}
- Referência visual: ${scope.reference || 'N/A'}
- Possui Logo: ${scope.hasLogo ? 'Sim' : 'Não (Precisa Criar)'}
- Possui Imagens: ${scope.hasImages ? 'Sim' : 'Não (Precisa Criar)'}

Observações do cliente:
${contact.notes || 'Nenhuma observação.'}
      `.trim()

      formData.append('message', message)
      if (pegatrouxaRef.current?.value) {
        formData.append('_pegatrouxa', pegatrouxaRef.current.value)
      }

      const result = await sendEmailAction(formData)
      if (result.error) throw new Error(result.error)
    } catch (e) {
      console.error(e)
    }

    setStatus('success')
  }

  const getEstimates = () => {
    if (plan === 'scale' || !scope.pageSize)
      return {
        price: t('slides.builder.visualizer.upon_request'),
        time: t('slides.builder.visualizer.tbd'),
      }

    let price = PAGE_SIZE_BASE[scope.pageSize].price + SOCIAL_BASE.price
    let days = PAGE_SIZE_BASE[scope.pageSize].days + SOCIAL_BASE.days

    ;(['auth', 'payments', 'seo', 'shipping', 'expiry'] as const).forEach((key) => {
      if (addons[key]) {
        price += ADDON_COST[key].price
        days += ADDON_COST[key].days
      }
    })

    if (!scope.hasLogo) {
      price += 15000
      days += 2
    }
    if (!scope.hasImages) {
      price += 10000
      days += 1
    }

    price = Math.floor(price * 1.1)

    const formattedPrice = new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
    }).format(price)
    return { price: formattedPrice, time: `${days} ${t('slides.builder.visualizer.work_days')}` }
  }

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return <Step1Site />
      case 2:
        return <Step2Identity />
      case 3:
        return <Step3Modules />
      case 4:
        return <Step4Contact pegatrouxaRef={pegatrouxaRef} />
      default:
        return null
    }
  }

  return (
    <div className="slide-container p-6 pt-8 pb-20 sm:px-20 sm:pt-16 sm:pb-24 lg:p-12 lg:pr-32 lg:pb-32 lg:pl-28 xl:p-16 xl:pr-22 xl:pb-40 xl:pl-40">
      <div className="flex h-full w-full max-w-7xl flex-col lg:flex-row lg:items-center lg:gap-16">
        <div className="hidden h-full w-5/12 shrink-0 overflow-hidden lg:order-2 lg:block lg:h-[75%]">
          <BuilderVisualizer
            plan={plan}
            pageSize={scope.pageSize}
            addons={addons}
            price={getEstimates().price}
            time={getEstimates().time}
          />
        </div>

        <div className="flex h-full w-full flex-col lg:order-1 lg:flex-1">
          <div className="mb-6 flex items-center justify-between lg:mb-8">
            <div className="text-foreground font-mono text-[10px] font-bold tracking-widest uppercase lg:text-sm">
              {t('slides.builder.step')} {step} <span className="text-accent">/</span> 4
            </div>
            <h3 className="slide-eyebrow !mb-0 text-right">
              {t('slides.builder.eyebrow')}
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="cursor-blink"
              />
            </h3>
          </div>

          <div className="relative h-[380px] w-full sm:h-[390px] lg:h-[390px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-auto flex w-full flex-col pb-0 lg:pb-0">
            <div className="mb-1 h-auto w-full shrink-0 lg:hidden">
              <BuilderVisualizer
                plan={plan}
                pageSize={scope.pageSize}
                addons={addons}
                price={getEstimates().price}
                time={getEstimates().time}
              />
            </div>

            <div className="border-border flex items-center justify-end border-t pt-2 lg:pt-6">
              <div className="flex gap-4">
                {step > 1 && (
                  <button
                    className="text-muted-foreground hover:text-foreground font-mono text-xs font-bold tracking-widest uppercase transition-colors"
                    onClick={prevStep}
                  >
                    {t('slides.builder.buttons.back')}
                  </button>
                )}
                {step < 4 ? (
                  <button
                    disabled={step === 1 && (!scope.pageSize || !scope.objective)}
                    className="border-accent text-accent hover:bg-accent disabled:border-border disabled:text-muted-foreground hover:text-background border px-6 py-2 font-mono text-xs font-bold tracking-widest uppercase transition-colors disabled:bg-transparent disabled:opacity-40"
                    onClick={nextStep}
                  >
                    {t('slides.builder.buttons.next')}
                  </button>
                ) : (
                  <button
                    disabled={
                      !contact.name ||
                      !contact.whatsapp ||
                      !contact.terms ||
                      status === 'loading' ||
                      status === 'success'
                    }
                    className="border-accent/30 bg-accent/5 text-accent hover:border-accent hover:bg-accent hover:text-background border px-6 py-2 font-mono text-xs font-bold tracking-widest uppercase transition-all duration-300 disabled:opacity-50"
                    onClick={submitRequest}
                  >
                    {status === 'loading'
                      ? '...'
                      : status === 'success'
                        ? t('slides.builder.buttons.success')
                        : t('slides.builder.buttons.send')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
