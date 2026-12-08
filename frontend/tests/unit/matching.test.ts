import { describe, expect, it } from 'vitest'
import { calculateScheduleFit, generateRecommendations, getAlternativeRecommendations, getPriorityWeights, getTopRecommendations, weightedAverage } from '@/services/recommendation.service'
import type { FitGroup } from '@/types'
import { answer, profile } from './fixtures'

const rank = (options = {}) => generateRecommendations(answer(options))
const score = (options = {}, club = profile('c02')) => generateRecommendations(answer(options), [club])[0]
describe('Priority-based matching', () => {
  it('ranks a technical student’s most relevant club', () => expect(rank()[0].clubId).toBe('c02'))
  it('ranks a student who wants to improve foreign language', () => {
    const results = rank({ q1: 'communicate', q2: 'languages', q3: ['language', 'speaking'], q4: 'confidence', q5: 'contest', q6: 'meet', q7: 'challenging', q9: 'SUNDAY:AFTERNOON' })
    expect(results[0].clubId).toBe('c04')
  })
  it('recognizes the goal of making friends', () => {
    expect(score({ q1: 'friends', q3: 'unknown', q4: 'belonging' }, profile('c03')).scores.goal).toBe(100)
  })
  it('does not dilute one interest match when more interests are selected', () => {
    expect(score({ q2: ['technology', 'sports', 'arts'] }).scores.interest).toBe(80)
    expect(score({ q2: ['technology'] }).scores.interest).toBe(80)
    expect(score({ q2: ['arts', 'media'] }, profile('c08')).scores.interest).toBe(90)
    expect(score({ q2: 'sports' }).scores.interest).toBe(0)
  })
  it('omits undefined interests and normalizes the available weights', () => {
    const result = score({ q2: 'unknown' })
    expect(result.scores.interest).toBeNull()
    expect(result.finalScore).toBeCloseTo(98.125)
    expect(result.coverage).toBe(.8)
  })
  it('scores only the proportion of skills present', () => {
    expect(score({ q3: ['technical', 'creativity'] }).scores.goal).toBe(87.5)
  })
  it('preserves a budget of 100,000 đồng and flags over-budget data', () => {
    const result = score({ q11: '100000' }, profile('c07'))
    expect(result.checklist.find(item => item.key === 'budget')?.score).toBe(0)
    expect(result.mismatchedCriteria.join(' ')).toContain('110.000')
    expect(result.mismatchedCriteria.join(' ')).toContain('100.000')
    expect(score({ q11: '100000' }, profile('c06')).checklist.find(item => item.key === 'budget')?.score).toBe(100)
  })
  it('satisfies a weekend session even if an optional weekday session conflicts', () => {
    expect(score({ q9: 'SATURDAY:MORNING' }).checklist.find(item => item.key === 'schedule')?.score).toBe(100)
  })
  it('uses exact day and time pairs and scores partial attendance', () => {
    const club = profile('c05')
    expect(calculateScheduleFit(club, ['TUESDAY:EVENING', 'WEDNESDAY:AFTERNOON']).score).toBe(0)
    expect(calculateScheduleFit(club, ['TUESDAY:AFTERNOON', 'SATURDAY:EVENING']).score).toBe(50)
  })
  it.each([
    ['interest', [45, 20, 15, 20]], ['goal', [20, 45, 15, 20]],
    ['experience', [20, 20, 40, 20]], ['practical', [20, 20, 15, 45]],
  ] as [FitGroup, number[]][])('uses %s weights in the computed result', (priority, expected) => {
    expect(Object.values(getPriorityWeights(priority))).toEqual(expected)
    const result = score({ q2: 'sports', q7: 'friendly', q11: '0', q15: priority })
    expect(result.finalScore).toBeCloseTo(Object.values(result.scores).reduce<number>((total, value, i) => total + (value ?? 0) * expected[i] / 100, 0))
  })
  it('does not let a practical conflict qualify as a primary recommendation', () => {
    const result = score({ q9: 'SATURDAY:EVENING' })
    expect(result.participationStatus).toBe('NEEDS_ADJUSTMENT')
    expect(result.mismatchedCriteria.join(' ')).toContain('Thứ Bảy')
    expect(getTopRecommendations([result])).toEqual([])
  })
  it('flags short weekly availability and lower commitment without adjusting the limits', () => {
    const result = score({ q10: '2', q12: 'LOW' })
    expect(result.mismatchedCriteria.join(' ')).toContain('tối đa 2 giờ')
    expect(result.checklist.find(item => item.key === 'commitment')?.score).toBe(0)
  })
  it('leaves absent data unscored and prioritizes conflict when data is incomplete', () => {
    const club = profile('c10')
    expect(score({}, club).participationStatus).toBe('NEEDS_INFORMATION')
    expect(score({}, club).scores.practical).toBeNull()
    club.monthlyFee = 200001
    expect(score({}, club).participationStatus).toBe('NEEDS_ADJUSTMENT')
  })
  it('does not infer all fixed slots from flexible availability', () => {
    expect(calculateScheduleFit(profile('c02'), ['flexible']).score).toBeNull()
    expect(calculateScheduleFit(profile('c03'), ['flexible']).score).toBe(100)
    expect(calculateScheduleFit(profile('c10'), ['flexible']).score).toBeNull()
  })
  it('supports beginners without penalizing them', () => {
    expect(score({ q13: 'new' }).finalScore).toBe(score({ q13: 'member' }).finalScore)
    expect(score({ q13: 'new' }).matchedCriteria).toContain('Phù hợp với sinh viên chưa có kinh nghiệm.')
  })
  it('returns an empty list for an empty catalog', () => expect(generateRecommendations(answer(), [])).toEqual([]))
  it('resolves ties consistently', () => {
    const first = profile('c02')
    const second = { ...first, id: 'c00' }
    const results = generateRecommendations(answer(), [first, second])
    expect(results[0].clubId).toBe('c00')
    expect(results).toEqual(generateRecommendations(answer(), [second, first]))
  })
  it('preserves null when every group lacks data', () => {
    const result = generateRecommendations({}, [profile('c10')])[0]
    expect(result.finalScore).toBeNull()
    expect(result.coverage).toBe(0)
    expect(weightedAverage([[null, 20], [null, 80]])).toBeNull()
  })
  it('changes discovery presentation without changing scores', () => {
    const strict = answer({ q14: 'strict', q16: 'focused' })
    const discover = answer({ q14: 'open', q16: 'discover' })
    const withDiscovery = generateRecommendations(discover)
    expect(generateRecommendations(strict)).toEqual(withDiscovery)
    expect(getAlternativeRecommendations(withDiscovery, strict, [])).toEqual([])
    const extras = getAlternativeRecommendations(withDiscovery, discover, ['c02'])
    expect(extras.length).toBeGreaterThan(0)
    expect(extras.every(item => Boolean(item.discoveryReason))).toBe(true)
  })
  it('keeps every score within 0 to 100 and reproduces the worked example', () => {
    expect(weightedAverage([[80, 20], [90, 20], [70, 15], [100, 45]])).toBe(89.5)
    expect(rank().every(item => item.finalScore === null || item.finalScore >= 0 && item.finalScore <= 100)).toBe(true)
  })
})
