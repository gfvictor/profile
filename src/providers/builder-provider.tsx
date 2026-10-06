'use client'

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
} from 'react'
import { sendGAEvent } from '@/lib'
import { Plan } from '@/slides'

const BUILDER_STEP_NAMES = ['choice', 'quiz', 'plan', 'addons', 'scope', 'contact'] as const

export interface Addons {
  auth: boolean
  db: boolean
  payments: boolean
  seo: boolean
  booking: boolean
}

interface Scope {
  objective: string
  colors: string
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
  tier?: Exclude<Plan, null | 'scale'>
  addons?: {
    auth?: boolean
    db?: boolean
    payments?: boolean
    seo?: boolean
    booking?: boolean
  }
}

export interface QuizState {
  questionIndex: number
  answers: QuizAnswer[]
  showResult: boolean
}

const initialQuizState: QuizState = { questionIndex: 0, answers: [], showResult: false }

export function deriveObjective(plan: Plan, addons: Addons): string {
  if (plan === 'basic') return 'Landing Page'
  if (addons.payments) return 'Loja Virtual'
  if (addons.auth || addons.db || addons.booking) return 'Web App'
  return 'Site Institucional'
}

interface BuilderContextType {
  step: number
  setStep: React.Dispatch<React.SetStateAction<number>>
  hasOwnSite: boolean
  setHasOwnSite: React.Dispatch<React.SetStateAction<boolean>>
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
  applyQuizRecommendation: (tier: Plan, objective: string, addons: Addons) => void
  quizAccepted: boolean
  setQuizAccepted: React.Dispatch<React.SetStateAction<boolean>>
}

const BuilderContext = createContext<BuilderContextType | undefined>(undefined)

export function BuilderProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(1)
  const [hasOwnSite, setHasOwnSite] = useState(false)
  const [plan, setPlan] = useState<Plan>(null)
  const [addons, setAddons] = useState<Addons>({
    auth: false,
    db: false,
    payments: false,
    seo: false,
    booking: false,
  })
  const [scope, setScope] = useState<Scope>({
    objective: '',
    colors: '',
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
  const [quizAccepted, setQuizAccepted] = useState(false)
  const resetQuiz = useCallback(() => setQuiz(initialQuizState), [])
  const isFirstStepRender = useRef(true)
  const pendingQuizAddonsRef = useRef<Addons | null>(null)

  const resetBuilder = useCallback(() => {
    setStep(1)
    setHasOwnSite(false)
    setPlan(null)
    setAddons({
      auth: false,
      db: false,
      payments: false,
      seo: false,
      booking: false,
    })
    setScope({
      objective: '',
      colors: '',
      hasLogo: true,
      hasImages: true,
    })
    setQuiz(initialQuizState)
    setQuizAccepted(false)
  }, [])

  const applyQuizRecommendation = useCallback(
    (tier: Plan, objective: string, quizAddons: Addons) => {
      pendingQuizAddonsRef.current = quizAddons
      setPlan(tier)
      setScope((prev) => ({ ...prev, objective }))
    },
    [],
  )

  useEffect(() => {
    if (isFirstStepRender.current) {
      isFirstStepRender.current = false
      return
    }
    sendGAEvent('event', 'builder_step_view', { step_name: BUILDER_STEP_NAMES[step - 1] })
  }, [step])

  useEffect(() => {
    if (pendingQuizAddonsRef.current) {
      setAddons(pendingQuizAddonsRef.current)
      pendingQuizAddonsRef.current = null
    } else {
      setAddons({
        auth: false,
        db: false,
        payments: false,
        seo: false,
        booking: false,
      })
    }
  }, [plan])

  useEffect(() => {
    setScope((prev) => {
      if (!plan) return prev

      const objective = deriveObjective(plan, addons)
      if (prev.objective === objective) return prev
      return { ...prev, objective }
    })
  }, [plan, addons])

  return (
    <BuilderContext.Provider
      value={{
        step,
        setStep,
        hasOwnSite,
        setHasOwnSite,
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
        quizAccepted,
        setQuizAccepted,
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
