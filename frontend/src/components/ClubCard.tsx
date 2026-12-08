import { ArrowUpRight, CalendarDays, CircleGauge, Star, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Club } from '@/types'
import { clubPath } from '@/services/catalog'
import { getReviewSummary } from '@/services/review.service'
import { formatCommitment, formatFee, formatRating, formatSchedule, MISSING, NO_REVIEWS } from '@/utils/format'
import { CategoryBadge, ClubImage, CompareButton } from './common'

export function ClubCard({ club }: { club: Club }) {
  const reviews = getReviewSummary(club.id)
  return <article className="club-card">
    <Link to={clubPath(club)} className="card-image-link" aria-label={`Xem hồ sơ ${club.name}`}>
      <ClubImage src={club.coverImageUrl} className="club-card-image" />
      {club.isDemo && <span className="demo-badge">Dữ liệu minh họa</span>}
      {!club.isDemo && club.isCoverIllustrative && <span className="demo-badge">Ảnh minh họa</span>}
    </Link>
    <div className="club-card-body">
      <CategoryBadge club={club} />
      <h3><Link to={clubPath(club)}>{club.name}</Link></h3>
      <p>{club.tagline}</p>
      <div className="activity-tags">{club.activities.length
        ? club.activities.slice(0, 3).map(activity => <span key={activity.name}>{activity.name}</span>)
        : <span>Hoạt động · {MISSING}</span>}</div>
      <ul className="card-facts">
        <li><CalendarDays /><span><span className="sr-only">Lịch sinh hoạt </span>{formatSchedule(club.schedule)}</span></li>
        <li><Wallet /><span><span className="sr-only">Chi phí </span>{formatFee(club.monthlyFee)}</span></li>
        <li><CircleGauge /><span>Cam kết {club.commitmentLevel ? formatCommitment(club.commitmentLevel).toLowerCase() : `· ${MISSING}`}</span></li>
      </ul>
      <p className="small muted flex items-center gap-1.5"><Star size={15} aria-hidden />{reviews.average === null ? NO_REVIEWS : `${formatRating(reviews.average)}/5 · ${reviews.count} đánh giá`}</p>
      <div className="club-card-actions">
        <Link to={clubPath(club)} className="text-link">Xem hồ sơ <ArrowUpRight size={16} aria-hidden /></Link>
        <CompareButton club={club} compact />
      </div>
    </div>
  </article>
}
