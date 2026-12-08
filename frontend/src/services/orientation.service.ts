import questionData from '@/data/questions.json'
import { DAYS, SLOTS, type Question, type SurveyAnswers, type SurveyStage } from '@/types'
import { DAY_LABELS, SLOT_LABELS } from '@/utils/format'

export const surveyVersion = questionData.version
export const stages = questionData.stages as SurveyStage[]
export const questions = stages.flatMap(stage => stage.questions)
export const slotKeys = DAYS.flatMap(day => SLOTS.map(slot => `${day}:${slot}`))
export const questionById = (id: string) => questions.find(question => question.id === id)
const optionByValue = (question: Question, value: string) => question.options.find(option => option.value === value)

export function answerLabel(questionId: string, value: string) {
  const option = questionById(questionId)?.options.find(option => option.value === value)
  if (option) return option.label
  if (questionId === 'q9') {
    const session = DAYS.flatMap(day => SLOTS.map(slot => ({ key: `${day}:${slot}`, label: `${DAY_LABELS[day]} · ${SLOT_LABELS[slot].toLowerCase()}` })))
    return session.find(session => session.key === value)?.label ?? value
  }
  return value
}

export function sanitizeAnswer(question: Question, input: unknown): string[] {
  if (!Array.isArray(input)) return []
  const valid = [...new Set<string>(input.filter((value): value is string =>
    typeof value === 'string' && (Boolean(optionByValue(question, value)) || (question.layout === 'SCHEDULE' && slotKeys.includes(value)))))]
  const exclusive = valid.find(value => optionByValue(question, value)?.exclusive)
  return exclusive ? [exclusive] : valid.slice(0, question.max)
}

export function parseAnswers(input: unknown): SurveyAnswers {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {}
  const raw = input as Record<string, unknown>
  return Object.fromEntries(questions.flatMap(question => {
    const answer = sanitizeAnswer(question, raw[question.id])
    return answer.length ? [[question.id, answer]] : []
  }))
}

export function toggleAnswer(question: Question, current: string[], value: string) {
  if (question.type !== 'MULTIPLE_CHOICE') return [value]
  if (current.includes(value)) return current.filter(item => item !== value)
  if (optionByValue(question, value)?.exclusive) return [value]
  const nonExclusive = current.filter(item => !optionByValue(question, item)?.exclusive)
  return nonExclusive.length >= question.max ? current : [...nonExclusive, value]
}

export function validateAnswers(answers: SurveyAnswers, subset = questions) {
  return subset.filter(question => {
    const current = answers[question.id] ?? []
    const valid = sanitizeAnswer(question, current)
    return (question.required && !valid.length) || valid.length !== current.length
  }).map(question => question.id)
}
