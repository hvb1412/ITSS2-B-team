import { getAllClubs } from '@/services/catalog'
import type { Club, SurveyAnswers } from '@/types'

export const profile = (id: string): Club => structuredClone(getAllClubs().find(club => club.id === id)!)
export const answer = (input: Record<string, string | string[]> = {}): SurveyAnswers => Object.fromEntries(
  Object.entries({
    q1: 'specialize', q2: 'technology', q3: ['technical', 'teamwork'], q4: 'project',
    q5: 'project', q6: 'solve', q7: 'learning', q8: 'specialist',
    q9: ['SATURDAY:MORNING'], q10: '4', q11: '100000', q12: 'MEDIUM',
    q13: 'new', q14: 'moderate', q15: 'goal', q16: 'balanced', ...input,
  }).map(([key, value]) => [key, Array.isArray(value) ? value : [value]]),
)
