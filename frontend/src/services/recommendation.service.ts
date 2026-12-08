import type { Club, ClubRecommendation, Criterion, FitGroup, SurveyAnswers, SlotKey } from '@/types'
import { COMMITMENTS } from '@/types'
import { formatCurrency, formatFee, formatHours, formatCommitment, formatSession } from '@/utils/format'
import { getAllClubs } from './catalog'
import { answerLabel, parseAnswers } from './orientation.service'
export { validateAnswers } from './orientation.service'

export const PRIORITY_WEIGHTS: Record<FitGroup, Record<FitGroup, number>> = {
  interest: { interest: 45, goal: 20, experience: 15, practical: 20 },
  goal: { interest: 20, goal: 45, experience: 15, practical: 20 },
  experience: { interest: 20, goal: 20, experience: 40, practical: 20 },
  practical: { interest: 20, goal: 20, experience: 15, practical: 45 },
}
export const GROUP_LABELS: Record<FitGroup, string> = {
  interest: 'Sở thích', goal: 'Mục tiêu phát triển', experience: 'Hoạt động và môi trường', practical: 'Điều kiện tham gia',
}
const CRITERION_LABELS: Record<Criterion, string> = {
  interest: GROUP_LABELS.interest, goal: GROUP_LABELS.goal, experience: GROUP_LABELS.experience,
  schedule: 'Lịch sinh hoạt', time: 'Thời gian mỗi tuần', budget: 'Ngân sách', commitment: 'Mức độ cam kết',
}

export const normalizeAnswers = parseAnswers
type WeightedScore = [score: number | null, weight: number]
type Signal = { score: number | null; match?: string; mismatch?: string; missing?: string }
const practicalWeights = { schedule: 35, time: 25, budget: 25, commitment: 15 } as const

export function weightedAverage(parts: WeightedScore[]) {
  const known = parts.filter((part): part is [number, number] => part[0] !== null)
  const weight = known.reduce((total, part) => total + part[1], 0)
  return weight ? known.reduce((total, [score, factor]) => total + score * factor, 0) / weight : null
}
const coverage = (parts: WeightedScore[]) =>
  parts.reduce((total, [score, weight]) => score === null ? total : total + weight, 0)
  / parts.reduce((total, [, weight]) => total + weight, 0)

export function getPriorityWeights(priority: string | undefined) {
  return priority && Object.hasOwn(PRIORITY_WEIGHTS, priority)
    ? PRIORITY_WEIGHTS[priority as FitGroup] : PRIORITY_WEIGHTS.goal
}

function compareTags(answers: SurveyAnswers, question: string, tags: string[], subject: string, mode: 'single' | 'alternatives' | 'ratio', ignored?: string): Signal {
  const selected = (answers[question] ?? []).filter(value => value !== ignored)
  if (!selected.length) return { score: null }
  if (!tags.length) return { score: null, missing: `Chưa có thông tin về ${subject}.` }
  const matched = selected.filter(value => tags.includes(value))
  const unmatched = selected.filter(value => !tags.includes(value))
  const label = (values: string[]) => values.map(value => answerLabel(question, value).toLocaleLowerCase('vi')).join(', ')
  let score = 0
  if (matched.length) {
    score = mode === 'ratio' ? matched.length / selected.length * 100
      : mode === 'alternatives' ? Math.min(100, 80 + (matched.length - 1) * 10) : 100
  }
  return {
    score,
    match: matched.length ? `Phù hợp về ${subject} · ${label(matched)}.` : undefined,
    mismatch: unmatched.length && (!matched.length || mode === 'ratio')
      ? `Chưa thấy ${subject} bạn chọn trong hồ sơ · ${label(unmatched)}.` : undefined,
  }
}

export function calculateScheduleFit(club: Club, available: string[] = []): Signal {
  const schedule = club.schedule
  if (!schedule || schedule.type === 'UNKNOWN') return { score: null, missing: 'CLB chưa có lịch sinh hoạt được ghi nhận.' }
  if (!available.length || available.includes('unknown')) return { score: null, missing: 'Bạn chưa xác định lịch rảnh để đối chiếu.' }
  const required = schedule.sessions.filter(session => session.required)
  if (schedule.type === 'FLEXIBLE' && !required.length) {
    return { score: 100, match: 'Lịch CLB linh hoạt, bạn có thể chọn buổi tham gia.' }
  }
  if (!schedule.sessions.length) return { score: null, missing: 'Hồ sơ chưa ghi ngày và khung giờ sinh hoạt.' }
  if (available.includes('flexible')) return { score: null, missing: 'Bạn chọn lịch linh hoạt. Hãy đối chiếu các buổi cố định cụ thể.' }
  const fits = (session: typeof schedule.sessions[number]) => available.includes(`${session.day}:${session.timeSlot}` satisfies SlotKey)
  if (required.length) {
    const conflicts = required.filter(session => !fits(session))
    return {
      score: (required.length - conflicts.length) / required.length * 100,
      match: conflicts.length < required.length ? `Rảnh ${required.length - conflicts.length}/${required.length} buổi bắt buộc.` : undefined,
      mismatch: conflicts.length ? `Trùng lịch buổi bắt buộc · ${conflicts.map(formatSession).join(', ')}.` : undefined,
    }
  }
  const matched = schedule.sessions.filter(fits)
  return matched.length ? { score: 100, match: `Bạn rảnh vào buổi sinh hoạt · ${matched.map(formatSession).join(', ')}.` }
    : { score: 0, mismatch: 'Các buổi sinh hoạt đã biết đều nằm ngoài lịch rảnh bạn chọn.' }
}

function timeFit(hours: number | null, limit: string | undefined): Signal {
  if (hours === null) return { score: null, missing: 'CLB chưa có thông tin số giờ mỗi tuần.' }
  if (!limit || ['unknown', 'flexible'].includes(limit)) return { score: null, missing: 'Bạn chưa chọn số giờ tối đa mỗi tuần.' }
  return hours <= Number(limit) ? { score: 100, match: `Yêu cầu ${formatHours(hours)}, trong giới hạn ${limit} giờ của bạn.` }
    : { score: 0, mismatch: `CLB cần ${formatHours(hours)}, bạn có thể dành tối đa ${limit} giờ.` }
}

function budgetFit(fee: number | null, limit: string | undefined): Signal {
  if (fee === null) return { score: null, missing: 'CLB chưa có thông tin chi phí.' }
  if (!limit || limit === 'unknown') return { score: null, missing: 'Bạn chưa xác định ngân sách hàng tháng.' }
  return limit === 'unlimited' || fee <= Number(limit)
    ? { score: 100, match: `Chi phí trong giới hạn của bạn · ${formatFee(fee)}.` }
    : { score: 0, mismatch: `Chi phí ${formatFee(fee)} vượt ngân sách ${formatCurrency(Number(limit))}/tháng.` }
}

function commitmentFit(level: Club['commitmentLevel'], capacity: string | undefined): Signal {
  if (!level) return { score: null, missing: 'CLB chưa có thông tin mức độ cam kết.' }
  const index = COMMITMENTS.findIndex(level => level === capacity)
  if (index === -1) return { score: null, missing: 'Bạn chưa xác định mức cam kết có thể dành cho CLB.' }
  return COMMITMENTS.indexOf(level) <= index
    ? { score: 100, match: `Mức cam kết ${formatCommitment(level).toLowerCase()} phù hợp với bạn.` }
    : { score: 0, mismatch: `CLB cần mức cam kết ${formatCommitment(level).toLowerCase()}, cao hơn lựa chọn của bạn.` }
}

function calculateRecommendation(club: Club, answers: SurveyAnswers): ClubRecommendation {
  const tags = club.matchingProfile
  const single = (id: string) => answers[id]?.[0]
  const interest = compareTags(answers, 'q2', tags.interestTags, 'lĩnh vực', 'alternatives', 'unknown')
  const goals: [Signal, number][] = [
    [compareTags(answers, 'q1', tags.goalTags, 'mục tiêu chính', 'single'), 50],
    [compareTags(answers, 'q3', tags.skillTags, 'kỹ năng', 'ratio', 'unknown'), 25],
    [compareTags(answers, 'q4', tags.outcomeTags, 'kết quả mong muốn', 'single'), 25],
  ]
  const experience: [Signal, number][] = [
    [compareTags(answers, 'q5', tags.activityTags, 'hoạt động', 'alternatives', 'variety'), 25],
    [compareTags(answers, 'q6', tags.experienceTags, 'trải nghiệm', 'single'), 25],
    [compareTags(answers, 'q7', tags.environmentTags, 'môi trường', 'single', 'none'), 25],
    [compareTags(answers, 'q8', tags.roleTags, 'vai trò', 'alternatives', 'explore'), 25],
  ]
  const practical = {
    schedule: calculateScheduleFit(club, answers.q9),
    time: timeFit(club.weeklyHours, single('q10')),
    budget: budgetFit(club.monthlyFee, single('q11')),
    commitment: commitmentFit(club.commitmentLevel, single('q12')),
  }
  const goalParts = goals.map(([signal, weight]): WeightedScore => [signal.score, weight])
  const experienceParts = experience.map(([signal, weight]): WeightedScore => [signal.score, weight])
  const practicalKeys = Object.keys(practicalWeights) as (keyof typeof practicalWeights)[]
  const practicalParts = practicalKeys.map((key): WeightedScore => [practical[key].score, practicalWeights[key]])
  const scores = {
    interest: interest.score, goal: weightedAverage(goalParts),
    experience: weightedAverage(experienceParts), practical: weightedAverage(practicalParts),
  }
  const weights = getPriorityWeights(single('q15'))
  const groups = Object.keys(scores) as FitGroup[]
  const parts = groups.map((key): WeightedScore => [scores[key], weights[key]])
  const signals = [interest, ...goals.map(([signal]) => signal), ...experience.map(([signal]) => signal), ...Object.values(practical)]
  const matchedCriteria = signals.flatMap(signal => signal.match ?? [])
  const mismatchedCriteria = signals.flatMap(signal => signal.mismatch ?? [])
  if (single('q13') === 'new') {
    if (tags.experienceRequired === true) mismatchedCriteria.push('Hồ sơ có yêu cầu kinh nghiệm. Hãy kiểm tra tiêu chí tham gia.')
    else if (tags.beginnerFriendly === true) matchedCriteria.push('Phù hợp với sinh viên chưa có kinh nghiệm.')
  }
  const participationStatus = Object.values(practical).some(({ score }) => score !== null && score < 100)
    ? 'NEEDS_ADJUSTMENT' : Object.values(practical).some(({ score }) => score === null) ? 'NEEDS_INFORMATION' : 'READY_TO_JOIN'
  const checklistScores = { interest: scores.interest, goal: scores.goal, experience: scores.experience,
    schedule: practical.schedule.score, time: practical.time.score, budget: practical.budget.score, commitment: practical.commitment.score }
  const checklist = (Object.keys(checklistScores) as Criterion[]).map(key => {
    const score = checklistScores[key]
    const matchThreshold = ['interest', 'goal', 'experience'].includes(key) ? 80 : 100
    return { key, label: CRITERION_LABELS[key], score,
      status: score === null ? 'UNKNOWN' as const : score >= matchThreshold ? 'MATCH' as const : 'REVIEW' as const }
  })
  const discoveryReason = [goals[0][0].match, goals[1][0].match, goals[2][0].match].filter(Boolean).join(' ') || undefined
  return {
    clubId: club.id, finalScore: weightedAverage(parts),
    preferenceScore: weightedAverage(parts.slice(0, 3)), scores, weights, participationStatus,
    matchedCriteria, mismatchedCriteria, missingInformation: signals.flatMap(signal => signal.missing ?? []), checklist, discoveryReason,
    coverage: (weights.interest * (interest.score === null ? 0 : 1) + weights.goal * coverage(goalParts)
      + weights.experience * coverage(experienceParts) + weights.practical * coverage(practicalParts)) / 100,
  }
}

export function rankRecommendations(results: ClubRecommendation[]) {
  return [...results].sort((a, b) =>
    (b.finalScore ?? -1) - (a.finalScore ?? -1)
    || Number(a.participationStatus === 'NEEDS_ADJUSTMENT') - Number(b.participationStatus === 'NEEDS_ADJUSTMENT')
    || b.coverage - a.coverage || a.clubId.localeCompare(b.clubId),
  )
}

export function generateRecommendations(answers: SurveyAnswers, clubs = getAllClubs()) {
  const normalized = normalizeAnswers(answers)
  return rankRecommendations(clubs.map(club => calculateRecommendation(club, normalized)))
}

export const getTopRecommendations = (results: ClubRecommendation[]) =>
  results.filter(result => result.participationStatus === 'READY_TO_JOIN' && result.finalScore !== null).slice(0, 3)

export function getAlternativeRecommendations(results: ClubRecommendation[], answers: SurveyAnswers, excluded: string[], clubs = getAllClubs()) {
  const interests = answers.q2?.filter(value => value !== 'unknown') ?? []
  if (!interests.length || !['balanced', 'discover'].includes(answers.q16?.[0])) return []
  return results.filter(result => {
    const club = clubs.find(club => club.id === result.clubId)
    return club && !excluded.includes(club.id) && !interests.includes(club.category) && result.discoveryReason &&
      !(answers.q14?.[0] === 'strict' && result.participationStatus === 'NEEDS_ADJUSTMENT')
  }).slice(0, 2)
}

export function getRecommendationsToReview(results: ClubRecommendation[], answers: SurveyAnswers) {
  return results.filter(result => result.participationStatus === 'NEEDS_ADJUSTMENT' &&
    Math.max(result.scores.interest ?? 0, result.scores.goal ?? 0) >= 60)
    .slice(0, answers.q14?.[0] === 'strict' ? 2 : 3)
}
