import { describe, expect, it } from 'vitest'
import { restoreSurvey } from '@/contexts/OrientationContext'
import { questions, stages, parseAnswers, toggleAnswer, validateAnswers } from '@/services/orientation.service'
import { getReportUrl } from '@/services/report.service'
import { getReviewSummary, getValidReviews } from '@/services/review.service'
import { isIsoDate } from '@/utils/format'
import type { ClubReview } from '@/types'
import { answer } from './fixtures'

describe('survey storage and inputs', () => {
  it('has four stages of four required questions', () => {
    expect(stages.map(stage => stage.questions.length)).toEqual([4, 4, 4, 4])
    expect(validateAnswers({})).toHaveLength(16)
    expect(validateAnswers(answer())).toEqual([])
  })
  it('enforces limits, exclusivity and valid schedule pairs', () => {
    const q2 = questions[1]
    expect(toggleAnswer(q2, ['research', 'arts', 'sports'], 'media')).toEqual(['research', 'arts', 'sports'])
    expect(toggleAnswer(q2, ['technology'], 'unknown')).toEqual(['unknown'])
    expect(toggleAnswer(q2, ['unknown'], 'media')).toEqual(['media'])
    expect(parseAnswers({ q9: ['MONDAY:NIGHT', 'SATURDAY:MORNING'], q2: ['unknown', 'sports'] })).toEqual({ q9: ['SATURDAY:MORNING'], q2: ['unknown'] })
    expect(parseAnswers({ q9: ['MONDAY:EVENING', 'flexible'] })).toEqual({ q9: ['flexible'] })
  })
  it('recovers malformed, stale or incomplete survey data', () => {
    expect(restoreSurvey({ version: 1, step: 99, completed: true, answers: { q1: ['specialize'] } }).step).toBe(0)
    expect(restoreSurvey({ version: 1, step: 99, completed: true, answers: {} }).completed).toBe(false)
    expect(restoreSurvey({ version: 0, answers: answer(), completed: true }).completed).toBe(false)
    expect(restoreSurvey({ version: 1, step: 3, answers: answer(), completed: true }).completed).toBe(true)
  })
})
describe('review and report integrations', () => {
  it('excludes unverified, nonconsenting, invalid and orphaned entries from ratings', () => {
    const sample: ClubReview = { id: 'unit', clubId: 'c02', reviewerName: 'Fixture', reviewerRole: 'FORMER_MEMBER',
      rating: 4, comment: 'Fixture', reviewedAt: '2026-01-01', membershipVerified: true, publicationConsent: true }
    const entries = [sample, { ...sample, id: 'next', rating: 5, reviewedAt: '2026-01-02' }, { ...sample, membershipVerified: false },
      { ...sample, publicationConsent: false }, { ...sample, rating: 7 }, { ...sample, clubId: 'unknown' },
      { ...sample, comment: ' ' }, { ...sample, reviewedAt: '2026-04-31' }]
    const reviews = getValidReviews(entries)
    expect(reviews).toHaveLength(2)
    expect(getReviewSummary('c02', reviews)).toMatchObject({ count: 2, average: 4.5, latest: { id: 'next' } })
    expect(getReviewSummary('c03', reviews)).toEqual({ count: 0, average: null, latest: null })
    expect(isIsoDate('2024-02-29')).toBe(true)
    expect(isIsoDate('2026-02-29')).toBe(false)
  })
  it('supports an unconfigured form and encodes the selected club when an entry is available', () => {
    expect(getReportUrl('CLB')).toBeNull()
    expect(getReportUrl('CLB', 'https://docs.google.com.evil.test/forms/d/test/viewform')).toBeNull()
    expect(getReportUrl('CLB', 'https://docs.google.com/forms/d/test/edit')).toBeNull()
    const url = getReportUrl('CLB Có Dấu & Dữ liệu', 'https://docs.google.com/forms/d/e/test/viewform', 'entry.123')
    expect(new URL(url!).searchParams.get('entry.123')).toBe('CLB Có Dấu & Dữ liệu')
    expect(getReportUrl('CLB', 'https://forms.gle/test', 'entry.123')).toBe('https://forms.gle/test')
  })
})
