import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ClubRecommendation, SurveyAnswers } from '@/types'
import { parseAnswers, questions, questionById, sanitizeAnswer, stages, surveyVersion, validateAnswers } from '@/services/orientation.service'
import { generateRecommendations } from '@/services/recommendation.service'
import { readStorage, writeStorage } from '@/utils/storage'

const KEY = 'clubcompass:orientation:v1'
type State = { version: number; step: number; answers: SurveyAnswers; completed: boolean }
const initial: State = { version: surveyVersion, step: 0, answers: {}, completed: false }

export function restoreSurvey(input: unknown = readStorage(KEY)): State {
  if (!input || typeof input !== 'object') return initial
  const { version, step, answers, completed } = input as Partial<State>
  if (version !== surveyVersion) return initial
  const restored = parseAnswers(answers)
  const firstIncomplete = stages.findIndex(stage => validateAnswers(restored, stage.questions).length > 0)
  const maxStep = firstIncomplete === -1 ? stages.length - 1 : firstIncomplete
  const safeStep = typeof step === 'number' && Number.isInteger(step) ? Math.max(0, Math.min(step, maxStep)) : 0
  return { version, step: safeStep, answers: restored, completed: completed === true && firstIncomplete === -1 }
}

type OrientationStore = State & {
  results: ClubRecommendation[]
  setAnswer: (id: string, values: string[]) => void
  removeAnswer: (id: string) => void
  nextStep: () => string[]
  previousStep: () => void
  goToStep: (index: number) => void
  validateStep: () => string[]
  submitSurvey: () => string[]
  resetSurvey: () => void
}
const OrientationContext = createContext<OrientationStore | null>(null)

export function OrientationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(restoreSurvey)
  const results = useMemo(() => state.completed ? generateRecommendations(state.answers) : [], [state.answers, state.completed])

  useEffect(() => { writeStorage(KEY, { ...state, results }) }, [state, results])

  function setAnswer(id: string, values: string[]) {
    const question = questionById(id)
    if (!question) return
    const answer = sanitizeAnswer(question, values)
    setState(previous => {
      const answers = { ...previous.answers }
      if (answer.length) answers[id] = answer
      else delete answers[id]
      return { ...previous, answers, completed: false }
    })
  }

  function validateStep() {
    return validateAnswers(state.answers, stages[state.step].questions)
  }

  function nextStep() {
    const invalid = validateStep()
    if (!invalid.length) setState(previous => ({ ...previous, step: Math.min(previous.step + 1, stages.length - 1) }))
    return invalid
  }

  function submitSurvey() {
    const invalid = validateAnswers(state.answers)
    if (!invalid.length) setState(previous => ({ ...previous, completed: true }))
    return invalid
  }

  return <OrientationContext.Provider value={{
    ...state, results, setAnswer, removeAnswer: id => setAnswer(id, []), validateStep, nextStep, submitSurvey,
    previousStep: () => setState(previous => ({ ...previous, step: Math.max(previous.step - 1, 0) })),
    goToStep: index => setState(previous => {
      if (!Number.isInteger(index) || !stages[index]) return previous
      if (index > previous.step && validateAnswers(previous.answers, questions.slice(0, index * 4)).length) return previous
      return { ...previous, step: index }
    }),
    resetSurvey: () => setState(initial),
  }}>{children}</OrientationContext.Provider>
}

export function useOrientation() {
  const context = useContext(OrientationContext)
  if (!context) throw new Error('OrientationProvider is required')
  return context
}
