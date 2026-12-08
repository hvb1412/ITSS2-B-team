import type { ClubSchedule, CommitmentLevel, Day, TimeSlot } from '@/types'

export const MISSING = 'Chưa có thông tin'
export const NO_REVIEWS = 'Chưa có đánh giá được xác minh'
export const NO_SOURCES = 'Chưa có nguồn được xác minh'
export const DAY_LABELS: Record<Day, string> = {
  MONDAY: 'Thứ Hai', TUESDAY: 'Thứ Ba', WEDNESDAY: 'Thứ Tư', THURSDAY: 'Thứ Năm',
  FRIDAY: 'Thứ Sáu', SATURDAY: 'Thứ Bảy', SUNDAY: 'Chủ nhật',
}
export const SLOT_LABELS: Record<TimeSlot, string> = { MORNING: 'Sáng', AFTERNOON: 'Chiều', EVENING: 'Tối' }
export const COMMITMENT_LABELS: Record<CommitmentLevel, string> = { LOW: 'Thấp', MEDIUM: 'Trung bình', HIGH: 'Cao' }
const number = new Intl.NumberFormat('vi-VN')
const date = new Intl.DateTimeFormat('vi-VN', { timeZone: 'UTC', dateStyle: 'medium' })

export const formatCurrency = (amount: number) => `${number.format(amount)} đ`
export const formatFee = (amount: number | null) => amount === null ? MISSING : amount === 0 ? 'Miễn phí' : `${formatCurrency(amount)}/tháng`
export const formatHours = (hours: number | null) => hours === null ? MISSING : `${number.format(hours)} giờ/tuần`
export const formatCommitment = (level: CommitmentLevel | null) => level ? COMMITMENT_LABELS[level] : MISSING
export const formatRating = (rating: number) => rating.toLocaleString('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
export const formatDate = (value: string | null) => value && Number.isFinite(Date.parse(value)) ? date.format(new Date(value)) : MISSING
export const formatSchedule = (schedule: ClubSchedule | null) => {
  if (!schedule || schedule.type === 'UNKNOWN') return MISSING
  return schedule.description || (schedule.type === 'FLEXIBLE' ? 'Lịch linh hoạt' : schedule.sessions.map(formatSession).join(', ') || MISSING)
}
export const formatSession = ({ day, timeSlot }: { day: Day; timeSlot: TimeSlot }) => `${DAY_LABELS[day]} · ${SLOT_LABELS[timeSlot].toLowerCase()}`

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return false
  try {
    const url = new URL(value)
    return !url.username && !url.password && Boolean(url.hostname)
  } catch { return false }
}
