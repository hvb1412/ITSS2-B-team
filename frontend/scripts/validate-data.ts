import { existsSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import clubs from '../src/data/clubs.json' with { type: 'json' }
import categories from '../src/data/categories.json' with { type: 'json' }
import reviews from '../src/data/reviews.json' with { type: 'json' }
import questionBank from '../src/data/questions.json' with { type: 'json' }
import { COMMITMENTS, DAYS, SLOTS } from '../src/types.ts'
import { isHttpUrl, isIsoDate } from '../src/utils/format.ts'

type Entry = Record<string, unknown>
const errors: string[] = []
const obj = (value: unknown): Entry => value && typeof value === 'object' && !Array.isArray(value) ? value as Entry : {}
const arr = (value: unknown): unknown[] => Array.isArray(value) ? value : []
const nonempty = (value: unknown): value is string => typeof value === 'string' && Boolean(value.trim())
const nullable = (value: unknown, validate: (value: unknown) => boolean) => value === null || validate(value)
const arrayOf = (value: unknown, validate: (value: unknown) => boolean) => Array.isArray(value) && value.every(validate)
function check(ok: unknown, at: string) { if (!ok) errors.push(at) }

function unique(values: unknown[], at: string) {
  check(new Set(values).size === values.length, `${at} trùng`)
}

function mediaUrl(value: unknown) {
  if (isHttpUrl(value)) return true
  if (typeof value !== 'string' || !/^\/images\/[\w./-]+$/.test(value) || value.includes('..')) return false
  const folder = resolve('public', 'images')
  const asset = resolve('public', value.slice(1))
  return asset.startsWith(folder + sep) && existsSync(asset)
}

const stages: unknown[] = questionBank.stages
const questions = stages.flatMap(stage => arr(obj(stage).questions).map(obj))
const optionValues = (question: string) => arr(questions.find(item => item.id === question)?.options).map(option => obj(option).value)
const categoryIds = categories.map(category => category.id)
const tags: Record<string, unknown[]> = {
  interestTags: categoryIds,
  goalTags: optionValues('q1'),
  skillTags: optionValues('q3').filter(tag => tag !== 'unknown'),
  outcomeTags: optionValues('q4'),
  activityTags: optionValues('q5').filter(tag => tag !== 'variety'),
  experienceTags: optionValues('q6'),
  environmentTags: optionValues('q7').filter(tag => tag !== 'none'),
  roleTags: optionValues('q8').filter(tag => tag !== 'explore'),
}
const validTagList = (input: unknown, key: string) => arrayOf(input, tag => tags[key].includes(tag)) && new Set(arr(input)).size === arr(input).length
const clubIds = clubs.map(club => club.id)
const validActivity = (item: unknown) => {
  const activity = obj(item)
  return nonempty(activity.name) && nonempty(activity.description) && tags.activityTags.includes(activity.type)
    && (!Object.hasOwn(activity, 'frequency') || nonempty(activity.frequency))
}
const validDepartment = (item: unknown) => {
  const department = obj(item)
  return nonempty(department.name) && nonempty(department.description) && validTagList(department.roleTags, 'roleTags')
    && (!Object.hasOwn(department, 'skillTags') || validTagList(department.skillTags, 'skillTags'))
}
const validSource = (item: unknown) => {
  const source = obj(item)
  return nonempty(source.name) && nullable(source.url, isHttpUrl) && nullable(source.checkedAt, isIsoDate)
    && (!Object.hasOwn(source, 'description') || nonempty(source.description))
}
const validMedia = (item: unknown) => {
  const media = obj(item)
  return nonempty(media.id) && ['IMAGE', 'VIDEO'].includes(String(media.type))
    && (media.type === 'VIDEO' ? isHttpUrl(media.url) : mediaUrl(media.url))
    && typeof media.isIllustrative === 'boolean'
    && (!Object.hasOwn(media, 'thumbnailUrl') || mediaUrl(media.thumbnailUrl))
    && (!Object.hasOwn(media, 'sourceUrl') || isHttpUrl(media.sourceUrl))
    && (!Object.hasOwn(media, 'caption') || nonempty(media.caption))
}

check(Number.isInteger(questionBank.version) && questionBank.version > 0, 'Phiên bản bộ câu hỏi')
check(stages.length === 4 && questions.length === 16, 'Khảo sát phải có 4 chặng và 16 câu')
stages.forEach((entry, index) => {
  const stage = obj(entry)
  check(stage.id === index + 1 && nonempty(stage.title) && arr(stage.questions).length === 4, `Chặng ${index + 1}`)
})
questions.forEach((question, index) => {
  const id = `q${index + 1}`
  check(question.id === id && nonempty(question.title) && question.required === true, `${id} id, tiêu đề, bắt buộc`)
  check(['MULTIPLE_CHOICE', 'SINGLE_CHOICE', 'SCENARIO_CHOICE'].includes(String(question.type)), `${id} loại câu hỏi`)
  check(question.layout === (id === 'q9' ? 'SCHEDULE' : undefined), `${id} bố cục`)
  check(Number.isInteger(question.max) && Number(question.max) > 0, `${id} giới hạn`)
  check(arr(question.options).length >= 2 && arrayOf(question.options, option =>
    nonempty(obj(option).value) && nonempty(obj(option).label) &&
    (!Object.hasOwn(obj(option), 'exclusive') || obj(option).exclusive === true)), `${id} lựa chọn`)
  unique(arr(question.options).map(option => obj(option).value), `${id} mã lựa chọn`)
})

check(categories.length === 8, 'Danh mục phải có 8 lĩnh vực')
unique(categoryIds, 'ID danh mục')
categories.forEach(category => {
  for (const key of ['id', 'name', 'description', 'icon', 'tone'] as const) check(nonempty(category[key]), `Danh mục ${category.id}.${key}`)
})
check(clubs.length >= 8 && clubs.length <= 10, 'Danh mục phải có 8–10 CLB')
unique(clubIds, 'ID CLB')
unique(clubs.map(club => club.slug), 'Slug CLB')
clubs.map(obj).forEach(club => {
  const id = String(club.id)
  const at = (field: string) => `CLB ${id} · ${field}`
  for (const key of ['id', 'name', 'tagline', 'description']) check(nonempty(club[key]), at(key))
  check(typeof club.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(club.slug), at('slug'))
  check(categoryIds.includes(String(club.category)), at('category'))
  check(typeof club.isDemo === 'boolean', at('isDemo'))
  for (const key of ['isCoverIllustrative', 'featured']) check(!Object.hasOwn(club, key) || typeof club[key] === 'boolean', at(key))
  check(!Object.hasOwn(club, 'shortName') || nonempty(club.shortName), at('shortName'))
  for (const key of ['logoUrl', 'coverImageUrl']) check(!Object.hasOwn(club, key) || mediaUrl(club[key]), at(key))
  for (const key of ['benefits', 'achievements', 'requirements']) check(arrayOf(club[key], nonempty), at(key))
  check(arrayOf(club.activities, validActivity), at('activities'))
  check(arrayOf(club.departments, validDepartment), at('departments'))
  check(arrayOf(club.gallery, validMedia), at('gallery'))
  unique(arr(club.gallery).map(item => obj(item).id), at('gallery id'))
  check(arrayOf(club.sources, validSource), at('sources'))
  check(nullable(club.lastUpdatedAt, isIsoDate), at('lastUpdatedAt (YYYY-MM-DD)'))
  check(nullable(club.monthlyFee, value => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0), at('monthlyFee'))
  check(nullable(club.weeklyHours, value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 168), at('weeklyHours'))
  check(nullable(club.commitmentLevel, value => COMMITMENTS.some(level => level === value)), at('commitmentLevel'))
  const matching = obj(club.matchingProfile)
  for (const key of Object.keys(tags)) check(validTagList(matching[key], key), at(`matchingProfile.${key}`))
  check(nullable(matching.beginnerFriendly, value => typeof value === 'boolean'), at('matchingProfile.beginnerFriendly'))
  check(!Object.hasOwn(matching, 'experienceRequired') || nullable(matching.experienceRequired, value => typeof value === 'boolean'), at('matchingProfile.experienceRequired'))

  if (club.schedule !== null) {
    const schedule = obj(club.schedule)
    check(['FIXED', 'FLEXIBLE', 'UNKNOWN'].includes(String(schedule.type)) && nonempty(schedule.description), at('schedule'))
    const sessions = arr(schedule.sessions).map(obj)
    check(Array.isArray(schedule.sessions) && sessions.every(session => DAYS.some(day => day === session.day)
      && SLOTS.some(slot => slot === session.timeSlot) && typeof session.required === 'boolean'), at('schedule.sessions'))
    unique(sessions.map(session => `${session.day}:${session.timeSlot}`), at('schedule.sessions'))
    check(schedule.type !== 'FIXED' || sessions.length > 0, at('FIXED cần ít nhất một buổi'))
    check(schedule.type !== 'UNKNOWN' || sessions.length === 0, at('UNKNOWN không có buổi đã xác định'))
  }

  if (club.recruitment !== null) {
    const recruitment = obj(club.recruitment)
    for (const key of ['period', 'targetAudience']) check(nullable(recruitment[key], nonempty), at(`recruitment.${key}`))
    for (const key of ['fanpageUrl', 'applicationUrl']) check(nullable(recruitment[key], isHttpUrl), at(`recruitment.${key}`))
    check(arrayOf(recruitment.criteria, nonempty), at('recruitment.criteria'))
  }
})

const reviewRows = (reviews as unknown[]).map(obj)
unique(reviewRows.map(review => review.id), 'ID đánh giá')
for (const review of reviewRows) {
  const at = `Đánh giá ${review.id}`
  for (const key of ['id', 'reviewerName', 'comment']) check(nonempty(review[key]), `${at}.${key}`)
  check(clubIds.includes(String(review.clubId)), `${at}.clubId`)
  check(typeof review.rating === 'number' && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5, `${at}.rating`)
  check(['CURRENT_MEMBER', 'FORMER_MEMBER'].includes(String(review.reviewerRole)), `${at}.reviewerRole`)
  check(isIsoDate(review.reviewedAt), `${at}.reviewedAt`)
  check(typeof review.membershipVerified === 'boolean' && typeof review.publicationConsent === 'boolean', `${at}.membershipVerified/publicationConsent`)
}

if (errors.length) {
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  console.log(`Cấu trúc hợp lệ: ${clubs.length} CLB, ${categories.length} lĩnh vực, ${questions.length} câu hỏi, ${reviews.length} đánh giá.`)
}
