'use client'

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react'
import { sendGAEvent } from '@/lib'
import { Plan } from '@/slides'

const BUILDER_STEP_NAMES = ['site', 'identity', 'modules', 'contact'] as const

export interface Addons {
  auth: boolean
  payments: boolean
  seo: boolean
  shipping: boolean
  expiry: boolean
}

interface Scope {
  pageSize: string
  objective: string
  colors: string
  reference: string
  hasLogo: boolean
  hasImages: boolean
}

interface Contact {
  name: string
  whatsapp: string
  email: string
  notes: string
  terms: boolean
}

export interface QuizAnswer {
  objective?: string
  pageSize?: string
  addons?: { auth?: boolean; payments?: boolean; seo?: boolean }
  recommendScale?: boolean
}

export interface QuizState {
  questionIndex: number
  answers: QuizAnswer[]
  showResult: boolean
}

const initialQuizState: QuizState = { questionIndex: 0, answers: [], showResult: false }

const EMPTY_ADDONS: Addons = {
  auth: false,
  payments: false,
  seo: false,
  shipping: false,
  expiry: false,
}

export const OBJECTIVES = ['Site', 'Web App', 'Loja Virtual'] as const

export const PAGE_SIZES = ['single', 'medium', 'large'] as const

const OBJECTIVE_ADDON_SIGNATURE: Record<string, { auth: boolean | null; payments: boolean }> = {
  Site: { auth: null, payments: false },
  'Web App': { auth: true, payments: false },
  'Loja Virtual': { auth: true, payments: true },
}

interface BuilderContextType {
  step: number
  setStep: React.Dispatch<React.SetStateAction<number>>
  plan: Plan
  setPlan: React.Dispatch<React.SetStateAction<Plan>>
  addons: Addons
  setAddons: React.Dispatch<React.SetStateAction<Addons>>
  scope: Scope
  setScope: React.Dispatch<React.SetStateAction<Scope>>
  contact: Contact
  setContact: React.Dispatch<React.SetStateAction<Contact>>
  status: 'idle' | 'loading' | 'success'
  setStatus: React.Dispatch<React.SetStateAction<'idle' | 'loading' | 'success'>>
  quiz: QuizState
  setQuiz: React.Dispatch<React.SetStateAction<QuizState>>
  resetQuiz: () => void
  resetBuilder: () => void
  applyQuizRecommendation: (objective: string, pageSize: string, addons: Addons) => void
  selectObjective: (objective: string) => void
}

const BuilderContext = createContext<BuilderContextType | undefined>(undefined)

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1)
  const [plan, setPlan] = useState<Plan>(null)
  const [addons, setAddons] = useState<Addons>(EMPTY_ADDONS)
  const [scope, setScope] = useState<Scope>({
    pageSize: '',
    objective: '',
    colors: '',
    reference: '',
    hasLogo: true,
    hasImages: true,
  })
  const [contact, setContact] = useState<Contact>({
    name: '',
    whatsapp: '',
    email: '',
    notes: '',
    terms: false,
  })
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle')
  const [quiz, setQuiz] = useState<QuizState>(initialQuizState)
  const resetQuiz = useCallback(() => setQuiz(initialQuizState), [])
  const isFirstStepRender = useRef(true)

  const resetBuilder = useCallback(() => {
    setStep(1)
    setPlan(null)
    setAddons(EMPTY_ADDONS)
    setScope({
      pageSize: '',
      objective: '',
      colors: '',
      reference: '',
      hasLogo: true,
      hasImages: true,
    })
    setQuiz(initialQuizState)
  }, [])

  const applyQuizRecommendation = useCallback(
    (objective: string, pageSize: string, quizAddons: Addons) => {
      setScope((prev) => ({ ...prev, objective, pageSize }))
      setAddons(quizAddons)
    },
    [],
  )

  const selectObjective = useCallback((objective: string) => {
    const signature = OBJECTIVE_ADDON_SIGNATURE[objective]
    setScope((prev) => ({ ...prev, objective }))
    setAddons((prev) => ({
      ...prev,
      auth: signature.auth === null ? prev.auth : signature.auth,
      payments: signature.payments,
    }))
  }, [])

  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false
      return
    }
    sendGAEvent('event', 'builder_step_view', { step_name: BUILDER_STEP_NAMES[step - 1] })
  }, [step])

  return (
    <BuilderContext.Provider
      value={{
        step,
        setStep,
        plan,
        setPlan,
        addons,
        setAddons,
        scope,
        setScope,
        contact,
        setContact,
        status,
        setStatus,
        quiz,
        setQuiz,
        resetQuiz,
        resetBuilder,
        applyQuizRecommendation,
        selectObjective,
      }}
    >
      {children}
    </BuilderContext.Provider>
  )
}

export function useBuilder() {
  const context = useContext(BuilderContext)
  if (context === undefined) {
    throw new Error('useBuilder must be used within a BuilderProvider')
  }
  return context
}
