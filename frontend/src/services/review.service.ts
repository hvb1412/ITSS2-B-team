import reviewData from '@/data/reviews.json'
import { getAllClubs } from './catalog'
import { isIsoDate } from '@/utils/format'
import type { ClubReview } from '@/types'

export function getValidReviews(reviews: ClubReview[] = reviewData, clubIds = getAllClubs().map(club => club.id)) {
  return reviews.filter(review =>
    clubIds.includes(review.clubId) && review.membershipVerified === true && review.publicationConsent === true &&
    ['CURRENT_MEMBER', 'FORMER_MEMBER'].includes(review.reviewerRole) &&
    Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5 &&
    Boolean(review.reviewerName?.trim()) && Boolean(review.comment?.trim()) && isIsoDate(review.reviewedAt),
  )
}

const publicReviews = getValidReviews()
export function getReviewsByClubId(id: string, reviews = publicReviews) {
  return reviews.filter(review => review.clubId === id)
    .sort((a, b) => b.reviewedAt.localeCompare(a.reviewedAt) || a.id.localeCompare(b.id))
}

export function getReviewSummary(id: string, reviews = publicReviews) {
  const entries = getReviewsByClubId(id, reviews)
  return {
    average: entries.length ? Math.round(entries.reduce((total, item) => total + item.rating, 0) / entries.length * 10) / 10 : null,
    count: entries.length,
    latest: entries[0] ?? null,
  }
}
