import { ArrowUpRight, ChevronDown, CircleAlert, CircleCheck, CircleHelp } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Club, ClubRecommendation } from '@/types'
import { clubPath } from '@/services/catalog'
import { GROUP_LABELS } from '@/services/recommendation.service'
import { CategoryBadge, ClubImage, CompareButton } from './common'

export const STATUS_LABELS = {
  READY_TO_JOIN: 'Phù hợp với điều kiện hiện tại',
  NEEDS_ADJUSTMENT: 'Cần cân nhắc điều kiện tham gia',
  NEEDS_INFORMATION: 'Cần tìm hiểu thêm thông tin',
}
const itemStyles = {
  MATCH: { Icon: CircleCheck, label: 'Phù hợp' },
  REVIEW: { Icon: CircleAlert, label: 'Cần cân nhắc' },
  UNKNOWN: { Icon: CircleHelp, label: 'Chưa đủ thông tin' },
}

export function Score({ value }: { value: number | null }) {
  return value === null ? <span className="small muted">Chưa đủ thông tin để đánh giá</span>
    : <span className="score"><strong>{Math.round(value)}%</strong> phù hợp</span>
}

export function ParticipationBadge({ status }: { status: ClubRecommendation['participationStatus'] }) {
  return <span className={`status-badge status-${status}`}>{STATUS_LABELS[status]}</span>
}

export function MatchDetails({ result, compact = false }: { result: ClubRecommendation; compact?: boolean }) {
  const { matchedCriteria, mismatchedCriteria, missingInformation } = result
  const groups = Object.entries(result.scores) as [keyof typeof result.scores, number | null][]
  return <>
    <ul className="match-checklist">
      {result.checklist.map(item => {
        const { Icon, label } = itemStyles[item.status]
        return <li key={item.key}><span>{item.label}</span><span className={`check-${item.status}`}><Icon size={16} />{label}</span></li>
      })}
    </ul>
    {matchedCriteria.length > 0 && <div className="match-reasons"><h4>Điều phù hợp</h4><ul>{(compact ? matchedCriteria.slice(0, 3) : matchedCriteria).map(text => <li key={text}>{text}</li>)}</ul></div>}
    {mismatchedCriteria.length > 0 && <div className="match-reasons caution"><h4>Điều cần cân nhắc</h4><ul>{mismatchedCriteria.map(text => <li key={text}>{text}</li>)}</ul></div>}
    {missingInformation.length > 0 && <div className="match-reasons"><h4>Thông tin còn thiếu</h4><ul>{missingInformation.map(text => <li key={text}>{text}</li>)}</ul></div>}
    {!compact && <div className="match-reasons">
      <h4>Điểm và trọng số cá nhân hóa</h4>
      <p className="small muted">Mong muốn {result.preferenceScore === null ? '· Chưa đủ dữ liệu' : `· ${Math.round(result.preferenceScore)}%`}</p>
      <dl className="score-breakdown">{groups.map(([key, score]) =>
        <div key={key}><dt>{GROUP_LABELS[key]}</dt><dd>{score === null ? 'Chưa có điểm' : `${Math.round(score)}%`} · Trọng số {result.weights[key]}%</dd></div>)}</dl>
    </div>}
  </>
}

export function RecommendationCard({ club, result, discovery = false }: { club: Club; result: ClubRecommendation; discovery?: boolean }) {
  return <article className="result-card">
    <Link to={clubPath(club)} className="card-image-link" aria-label={`Xem hồ sơ ${club.name}`}>
      <ClubImage src={club.coverImageUrl} className="club-card-image" />
      {club.isDemo && <span className="demo-badge">Dữ liệu minh họa</span>}
      {!club.isDemo && club.isCoverIllustrative && <span className="demo-badge">Ảnh minh họa</span>}
    </Link>
    <div className="result-card-body">
      <div className="result-heading"><CategoryBadge club={club} /><Score value={result.finalScore} /></div>
      <h3>{club.name}</h3>
      <ParticipationBadge status={result.participationStatus} />
      {discovery && result.discoveryReason && <p className="discovery-reason">{result.discoveryReason}</p>}
      <details className="disclosure result-details">
        <summary>Match Checklist <ChevronDown size={16} /></summary>
        <MatchDetails result={result} compact />
      </details>
      <div className="club-card-actions"><Link to={clubPath(club)} className="text-link">Xem hồ sơ <ArrowUpRight size={16} /></Link><CompareButton club={club} compact /></div>
    </div>
  </article>
}
