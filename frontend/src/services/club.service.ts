import { normalizeText } from '@/utils/search'
import { COMMITMENTS, type Club } from '@/types'
import { categories, getAllClubs, getCategory } from './catalog'
import { getReviewSummary } from './review.service'

export { getAllClubs, getClubBySlug, getClubsByCategory, getClubsByIds } from './catalog'

export const FILTER_GROUPS = {
  category: categories.map(({ id, name }) => [id, name]),
  day: [['weekday', 'Ngày trong tuần'], ['weekend', 'Cuối tuần']],
  time: [['MORNING', 'Buổi sáng'], ['AFTERNOON', 'Buổi chiều'], ['EVENING', 'Buổi tối']],
  flexible: [['yes', 'Lịch linh hoạt']],
  fee: [['free', 'Miễn phí'], ['low', '1–100.000 đ/tháng'], ['mid', 'Trên 100.000–300.000 đ'], ['high', 'Trên 300.000 đ'], ['unknown', 'Chưa có thông tin']],
  commitment: COMMITMENTS.map((key, index) => [key, ['Thấp', 'Trung bình', 'Cao'][index]]),
} satisfies Record<string, string[][]>

export const NEEDS = [
  { id: 'specialize', label: 'Phát triển chuyên môn', description: 'Tôi muốn phát triển chuyên môn' },
  { id: 'friends', label: 'Kết bạn', description: 'Tôi muốn kết bạn' },
  { id: 'discover', label: 'Thử sức với điều mới', description: 'Tôi muốn thử sức với điều mới' },
  { id: 'impact', label: 'Hoạt động cộng đồng', description: 'Tôi muốn tham gia hoạt động cộng đồng' },
  { id: 'schedule', label: 'Phù hợp với lịch học', description: 'Tôi muốn tìm CLB phù hợp với lịch học' },
]

export const SORTS = {
  name: 'Tên A–Z', 'fee-low': 'Chi phí thấp đến cao', 'fee-high': 'Chi phí cao đến thấp',
  rating: 'Đánh giá cao đến thấp', updated: 'Mới cập nhật',
}
export type Sort = keyof typeof SORTS
export const FILTER_KEYS = Object.keys(FILTER_GROUPS) as (keyof typeof FILTER_GROUPS)[]
export type Filters = Record<keyof typeof FILTER_GROUPS, string[]> & { need: string }
export const isWeekend = (day: string) => ['SATURDAY', 'SUNDAY'].includes(day)

export function getFilters(query: URLSearchParams): Filters {
  return {
    category: get('category'), day: get('day'), time: get('time'), flexible: get('flexible'),
    fee: get('fee'), commitment: get('commitment'),
    need: NEEDS.find(need => need.id === query.get('need'))?.id ?? '',
  }
  function get(key: keyof typeof FILTER_GROUPS) {
    const valid = FILTER_GROUPS[key].map(([value]) => value)
    return [...new Set(query.getAll(key).filter(value => valid.includes(value)))]
  }
}

export function searchClubs(query: string, clubs = getAllClubs()) {
  const words = normalizeText(query).split(' ').filter(Boolean)
  if (!words.length) return clubs
  return clubs.filter(club => {
    const text = normalizeText([club.name, club.shortName, getCategory(club.category)?.name, club.tagline, club.description].join(' '))
    return words.every(word => text.includes(word))
  })
}

function feeBand(amount: number | null) {
  if (amount === null) return 'unknown'
  if (amount === 0) return 'free'
  if (amount <= 100000) return 'low'
  if (amount <= 300000) return 'mid'
  return 'high'
}

function scheduleMatches(club: Club, filters: Filters) {
  const { day, time, flexible } = filters
  if (!(day.length || time.length || flexible.length)) return true
  const schedule = club.schedule
  if (!schedule || schedule.type === 'UNKNOWN') return false
  const dateMatch = Boolean((day.length || time.length) && schedule.sessions.some(session =>
    (!day.length || day.includes(isWeekend(session.day) ? 'weekend' : 'weekday')) &&
    (!time.length || time.includes(session.timeSlot)),
  ))
  return dateMatch || Boolean(flexible.length && schedule.type === 'FLEXIBLE')
}

export function filterClubs(clubs: Club[], filters: Filters) {
  return clubs.filter(club =>
    (!filters.category.length || filters.category.includes(club.category)) &&
    (!filters.fee.length || filters.fee.includes(feeBand(club.monthlyFee))) &&
    (!filters.commitment.length || (club.commitmentLevel && filters.commitment.includes(club.commitmentLevel))) &&
    (!filters.need || (filters.need === 'schedule' ? club.schedule?.type === 'FLEXIBLE' : club.matchingProfile.goalTags.includes(filters.need))) &&
    scheduleMatches(club, filters),
  )
}

const byName = (a: Club, b: Club) => a.name.localeCompare(b.name, 'vi') || a.id.localeCompare(b.id)

export function sortClubs(clubs: Club[], sort: Sort, rating = (id: string) => getReviewSummary(id).average) {
  const values = new Map(clubs.map(club => [club.id, sort === 'rating' ? rating(club.id)
    : sort === 'updated' ? (club.lastUpdatedAt ? Date.parse(club.lastUpdatedAt) : null) : club.monthlyFee]))
  return [...clubs].sort((a, b) => {
    if (sort === 'name') return byName(a, b)
    const first = values.get(a.id) ?? null
    const second = values.get(b.id) ?? null
    if (first === null) return second === null ? byName(a, b) : 1
    if (second === null) return -1
    return (sort === 'fee-low' ? first - second : second - first) || byName(a, b)
  })
}
