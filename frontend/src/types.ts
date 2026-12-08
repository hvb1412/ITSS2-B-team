export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as const
export const SLOTS = ['MORNING', 'AFTERNOON', 'EVENING'] as const
export const COMMITMENTS = ['LOW', 'MEDIUM', 'HIGH'] as const
export type Day = typeof DAYS[number]
export type TimeSlot = typeof SLOTS[number]
export type SlotKey = `${Day}:${TimeSlot}`
export type CommitmentLevel = typeof COMMITMENTS[number]

export interface Category {
  id: string
  name: string
  description: string
  icon: string
  tone: string
}

export interface ClubActivity { name: string; description: string; type: string; frequency?: string }
export interface ClubDepartment { name: string; description: string; roleTags: string[]; skillTags?: string[] }
export interface ClubSchedule {
  type: 'FIXED' | 'FLEXIBLE' | 'UNKNOWN'
  sessions: { day: Day; timeSlot: TimeSlot; required: boolean }[]
  description: string
}
export interface RecruitmentInfo {
  period: string | null
  targetAudience: string | null
  criteria: string[]
  fanpageUrl: string | null
  applicationUrl: string | null
}
export interface ClubSource {
  name: string
  url: string | null
  checkedAt: string | null
  description?: string
}
export interface MediaItem {
  id: string
  type: 'IMAGE' | 'VIDEO'
  url: string
  thumbnailUrl?: string
  caption?: string
  sourceUrl?: string
  isIllustrative: boolean
}
export interface ClubMatchingProfile {
  interestTags: string[]
  goalTags: string[]
  activityTags: string[]
  skillTags: string[]
  environmentTags: string[]
  experienceTags: string[]
  roleTags: string[]
  outcomeTags: string[]
  beginnerFriendly: boolean | null
  experienceRequired?: boolean | null
}
export interface Club {
  id: string
  slug: string
  name: string
  shortName?: string
  tagline: string
  description: string
  category: string
  logoUrl?: string
  coverImageUrl?: string
  isCoverIllustrative?: boolean
  featured?: boolean
  activities: ClubActivity[]
  departments: ClubDepartment[]
  benefits: string[]
  achievements: string[]
  schedule: ClubSchedule | null
  monthlyFee: number | null
  weeklyHours: number | null
  commitmentLevel: CommitmentLevel | null
  requirements: string[]
  recruitment: RecruitmentInfo | null
  gallery: MediaItem[]
  matchingProfile: ClubMatchingProfile
  sources: ClubSource[]
  lastUpdatedAt: string | null
  isDemo: boolean
}
export interface ClubReview {
  id: string
  clubId: string
  reviewerName: string
  reviewerRole: 'CURRENT_MEMBER' | 'FORMER_MEMBER'
  rating: number
  comment: string
  reviewedAt: string
  membershipVerified: boolean
  publicationConsent: boolean
}

export interface QuestionOption { value: string; label: string; exclusive?: boolean }
export interface Question {
  id: string
  title: string
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'SCENARIO_CHOICE'
  required: boolean
  max: number
  layout?: 'SCHEDULE'
  options: QuestionOption[]
}
export interface SurveyStage { id: number; title: string; questions: Question[] }
export type SurveyAnswers = Record<string, string[]>
export type FitGroup = 'interest' | 'goal' | 'experience' | 'practical'
export type Criterion = Exclude<FitGroup, 'practical'> | 'schedule' | 'time' | 'budget' | 'commitment'
export type ParticipationStatus = 'READY_TO_JOIN' | 'NEEDS_ADJUSTMENT' | 'NEEDS_INFORMATION'
export interface ChecklistItem {
  key: Criterion
  label: string
  score: number | null
  status: 'MATCH' | 'REVIEW' | 'UNKNOWN'
}
export interface ClubRecommendation {
  clubId: string
  finalScore: number | null
  scores: Record<FitGroup, number | null>
  preferenceScore: number | null
  weights: Record<FitGroup, number>
  participationStatus: ParticipationStatus
  matchedCriteria: string[]
  mismatchedCriteria: string[]
  missingInformation: string[]
  checklist: ChecklistItem[]
  discoveryReason?: string
  coverage: number
}
