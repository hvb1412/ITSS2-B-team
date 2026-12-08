import { ArrowRight, CalendarDays, ChevronDown, Clock3, Compass, Pencil, Scale, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Breadcrumb, Crumb, EmptyState } from '@/components/common'
import { MatchDetails, ParticipationBadge, RecommendationCard, Score } from '@/components/recommendations'
import { Button } from '@/components/ui/button'
import { useOrientation } from '@/contexts/OrientationContext'
import { clubPath, getClubById } from '@/services/catalog'
import { answerLabel } from '@/services/orientation.service'
import { getAlternativeRecommendations, getRecommendationsToReview, getTopRecommendations } from '@/services/recommendation.service'
import type { ClubRecommendation } from '@/types'

const preferenceQuestions = [['q1', 'Mục tiêu'], ['q2', 'Lĩnh vực'], ['q5', 'Hoạt động'], ['q8', 'Vai trò'], ['q15', 'Ưu tiên']]
const conditions = [
  { id: 'q9', label: 'Lịch rảnh', Icon: CalendarDays },
  { id: 'q10', label: 'Thời gian mỗi tuần', Icon: Clock3 },
  { id: 'q11', label: 'Ngân sách mỗi tháng', Icon: Wallet },
  { id: 'q12', label: 'Mức cam kết', Icon: Scale },
]
function Cards({ items, discovery }: { items: ClubRecommendation[]; discovery?: boolean }) {
  return <div className="recommendation-grid">{items.map(result => {
    const club = getClubById(result.clubId)
    return club && <RecommendationCard club={club} result={result} key={club.id} discovery={discovery} />
  })}</div>
}

export function RecommendationPage() {
  const { completed, results, answers } = useOrientation()
  const top = getTopRecommendations(results)
  const strict = answers.q14?.[0] === 'strict'
  const scored = results.filter(result => result.finalScore !== null)
  const closest = top.length ? [] : scored
    .filter(result => !strict || result.participationStatus !== 'NEEDS_ADJUSTMENT')
    .slice(0, 2)
  const shown = [...top, ...closest].map(result => result.clubId)
  const conflicts = strict && !top.length && !closest.length
    ? scored.filter(result => result.participationStatus === 'NEEDS_ADJUSTMENT').slice(0, 2)
    : getRecommendationsToReview(results, answers)
  const review = conflicts.filter(result => !shown.includes(result.clubId))
  const alternative = getAlternativeRecommendations(results, answers, [...shown, ...review.map(result => result.clubId)])
  const goal = answers.q1?.[0]
  const priority = answers.q15?.[0]
  return <div className="wrap page">
    <Breadcrumb><Crumb to="/orientation">Tìm CLB cho tôi</Crumb><Crumb>Kết quả đề xuất</Crumb></Breadcrumb>
    {!completed ? <EmptyState title="Kết quả đề xuất của bạn" text="Hoàn thành khảo sát định hướng để xem các CLB phù hợp với mong muốn và điều kiện của bạn.">
      <Button asChild><Link to="/orientation">Đến bài khảo sát <ArrowRight size={17} /></Link></Button>
    </EmptyState> : <>
      <div className="page-intro">
        <p className="eyebrow"><Compass size={17} /> Kết quả định hướng</p>
        <h1>Đây là những CLB bạn nên tìm hiểu.</h1>
        {goal && priority && <p>Mục tiêu của bạn là {answerLabel('q1', goal).toLocaleLowerCase('vi')}. Kết quả ưu tiên tiêu chí bạn chọn về {({ interest: 'sở thích', goal: 'mục tiêu phát triển', experience: 'trải nghiệm', practical: 'điều kiện tham gia' } as Record<string, string>)[priority]}.</p>}
      </div>
      <div className="panel results-profile">
        <div className="section-header"><h2>Mong muốn và điều kiện của bạn</h2><Button asChild variant="outline" size="sm"><Link to="/orientation"><Pencil size={15} /> Điều chỉnh câu trả lời</Link></Button></div>
        <div className="summary-chips">{preferenceQuestions.map(([id, label]) => <span className="chip" key={id}><strong>{label}</strong> {answers[id]?.map(value => answerLabel(id, value)).join(', ')}</span>)}</div>
        <dl className="condition-grid">{conditions.map(({ id, label, Icon }) => <div key={id}>
          <dt><Icon size={17} />{label}</dt><dd>{id === 'q9' && answers.q9?.[0]?.includes(':')
            ? <details className="disclosure"><summary>{answers.q9.length} khung giờ <ChevronDown size={14} /></summary><ul className="text-list">{answers.q9.map(value => <li key={value}>{answerLabel(id, value)}</li>)}</ul></details>
            : answers[id]?.map(value => answerLabel(id, value)).join(', ')}</dd>
        </div>)}</dl>
      </div>
      {results.length === 0 ? <EmptyState title="Danh mục chưa có CLB" text="Khi danh mục có hồ sơ, kết quả sẽ được tính từ câu trả lời đã lưu." /> : <>
        <section className="result-section">
          <h2>Đề xuất chính</h2>
          {top.length ? <Cards items={top} /> : <>
            <p className="notice"><Compass size={18} />{closest.length ? 'Chưa có CLB được xác định là phù hợp với đầy đủ điều kiện hiện tại. Đây là những lựa chọn gần nhất.' : scored.length ? 'Các CLB có điểm đều có điều kiện cần cân nhắc. Bạn có thể xem chi tiết ở phần bên dưới.' : 'Chưa đủ thông tin để chấm điểm các CLB trong danh mục.'}</p>
            <Cards items={closest} />
          </>}
        </section>
        {review.length > 0 && <section className="result-section">
          <h2>Điều kiện cần cân nhắc</h2>
          <p className="muted">Các CLB khớp với sở thích hoặc mục tiêu của bạn và có điều kiện tham gia cần xem kỹ.</p>
          <Cards items={review} />
        </section>}
        {alternative.length > 0 && <section className="result-section">
          <h2>{answers.q16?.[0] === 'discover' ? 'Có thể bạn chưa từng nghĩ đến' : 'Khám phá thêm'}</h2>
          <p className="muted">Lựa chọn ngoài lĩnh vực bạn chọn, có hoạt động gắn với mục tiêu hoặc kỹ năng bạn muốn phát triển.</p>
          <Cards items={alternative} discovery />
        </section>}
        <details className="panel disclosure all-results">
          <summary>Xem tất cả kết quả phù hợp <ChevronDown size={20} /></summary>
          {results.map(result => {
            const club = getClubById(result.clubId)
            return club && <details className="disclosure result-row" key={club.id}>
              <summary><span>{club.name}</span><Score value={result.finalScore} /><ChevronDown size={16} /></summary>
              <ParticipationBadge status={result.participationStatus} /><MatchDetails result={result} />
              <Button variant="outline" size="sm" className="mt-3" asChild><Link to={clubPath(club)}>Xem hồ sơ <ArrowRight size={16} /></Link></Button>
            </details>
          })}
        </details>
      </>}
    </>}
  </div>
}
