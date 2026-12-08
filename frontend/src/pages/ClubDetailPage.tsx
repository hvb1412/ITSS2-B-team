import { ArrowUpRight, CalendarDays, CircleGauge, Clock3, Flag, Info, Play, Star, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Breadcrumb, CategoryBadge, CategoryIcon, ClubImage, CompareButton, Crumb, EmptyState } from '@/components/common'
import { MatchDetails, ParticipationBadge, Score } from '@/components/recommendations'
import { Button } from '@/components/ui/button'
import { useOrientation } from '@/contexts/OrientationContext'
import { getCategory, getClubBySlug } from '@/services/catalog'
import { answerLabel } from '@/services/orientation.service'
import { getReportUrl } from '@/services/report.service'
import { getReviewsByClubId, getReviewSummary } from '@/services/review.service'
import { formatCommitment, formatDate, formatFee, formatHours, formatRating, formatSchedule, formatSession, MISSING, NO_REVIEWS, NO_SOURCES } from '@/utils/format'

const links = [['overview', 'Tổng quan'], ['activities', 'Hoạt động'], ['departments', 'Các ban'], ['join', 'Tham gia'], ['reviews', 'Đánh giá'], ['sources', 'Nguồn thông tin']]
const external = { target: '_blank', rel: 'noopener noreferrer' }
const list = (values: string[]) => values.length ? <ul className="text-list">{values.map(value => <li key={value}>{value}</li>)}</ul> : <p className="muted">{MISSING}</p>

export function ClubDetailPage() {
  const { slug } = useParams()
  const { results } = useOrientation()
  const club = getClubBySlug(slug ?? '')
  if (!club) return <div className="wrap page"><EmptyState title="Không tìm thấy hồ sơ CLB" text="Hồ sơ này có thể đã được chuyển hoặc gỡ khỏi danh mục.">
    <Button asChild><Link to="/explore">Về danh mục CLB</Link></Button>
  </EmptyState></div>
  const result = results.find(item => item.clubId === club.id)
  const reviews = getReviewsByClubId(club.id)
  const { average, count } = getReviewSummary(club.id)
  const recruitment = club.recruitment
  const reportUrl = getReportUrl(club.name, import.meta.env.VITE_REPORT_FORM_URL, import.meta.env.VITE_REPORT_CLUB_ENTRY_ID)
  const verifiedSources = club.sources.filter(source => source.checkedAt !== null)
  const facts = [
    { label: 'Lịch sinh hoạt', value: formatSchedule(club.schedule), Icon: CalendarDays },
    { label: 'Chi phí', value: formatFee(club.monthlyFee), Icon: Wallet },
    { label: 'Thời gian', value: formatHours(club.weeklyHours), Icon: Clock3 },
    { label: 'Cam kết', value: formatCommitment(club.commitmentLevel), Icon: CircleGauge },
    { label: 'Tuyển thành viên', value: recruitment?.period ?? MISSING, Icon: Info },
  ]

  return <div className="wrap page detail-page">
    <Breadcrumb><Crumb to="/explore">Khám phá CLB</Crumb><Crumb>{club.name}</Crumb></Breadcrumb>
    <div className="profile-cover">
      <ClubImage src={club.coverImageUrl} className="profile-cover-photo" eager />
      {(club.isDemo || club.isCoverIllustrative) && <span className="demo-badge">{club.isDemo ? 'Dữ liệu minh họa' : 'Ảnh minh họa'}</span>}
    </div>
    <header className="profile-header">
      {club.logoUrl ? <ClubImage src={club.logoUrl} className="profile-logo" /> : <CategoryIcon category={getCategory(club.category)} />}
      <div>
        <CategoryBadge club={club} />
        <h1>{club.name}</h1><p>{club.tagline}</p>
        <p className="small muted flex items-center gap-1.5"><Star size={16} />{average === null ? NO_REVIEWS : `${formatRating(average)}/5 · ${count} đánh giá`}</p>
      </div>
      <div className="profile-actions">
        {recruitment?.fanpageUrl && <Button variant="outline" asChild><a href={recruitment.fanpageUrl} {...external}>Xem fanpage <ArrowUpRight size={16} /></a></Button>}
        <CompareButton club={club} />
      </div>
    </header>
    <dl className="profile-facts">{facts.map(({ label, value, Icon }) => <div key={label}><dt><Icon size={18} />{label}</dt><dd>{value}</dd></div>)}</dl>

    <nav aria-label="Nội dung hồ sơ" className="profile-nav">{links.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</nav>
    <div className="profile-content">
      <section id="overview" className="panel">
        <h2>Tổng quan</h2><p>{club.description}</p>
        <div className="profile-columns">
          <div><h3>Mục tiêu hoạt động</h3>{list(club.matchingProfile.goalTags.map(value => answerLabel('q1', value)))}</div>
          <div><h3>Lợi ích khi tham gia</h3>{list(club.benefits)}</div>
          <div><h3>Môi trường</h3>{list(club.matchingProfile.environmentTags.map(value => answerLabel('q7', value)))}</div>
          <div><h3>Thành tích</h3>{list(club.achievements)}</div>
        </div>
      </section>
      {result && <section className="panel">
        <div className="section-header"><h2>Mức độ phù hợp với bạn</h2><Score value={result.finalScore} /></div>
        <ParticipationBadge status={result.participationStatus} /><MatchDetails result={result} />
      </section>}
      <section id="activities" className="panel"><h2>Hoạt động</h2>
        {club.activities.length ? <div className="profile-columns">{club.activities.map(item => <article className="inset-card" key={item.name}><h3>{item.name}</h3><p>{item.description}</p>{item.frequency && <span className="badge tone-sage">{item.frequency}</span>}</article>)}</div> : <p className="muted">{MISSING}</p>}
        <h3 className="mt-6">Hình ảnh và video</h3>
        {club.gallery.length ? <div className="media-grid">{club.gallery.map(item =>
          <figure key={item.id} className="media-item">
            {item.type === 'VIDEO' ? <a href={item.url} {...external} className="video-link">
              {item.thumbnailUrl && <ClubImage src={item.thumbnailUrl} className="gallery-img" />}<span><Play size={16} /> Mở video <ArrowUpRight size={15} /></span>
            </a> : <a href={item.url} {...external} aria-label={item.caption ? `Mở ảnh: ${item.caption}` : 'Mở ảnh kích thước đầy đủ'}>
              <ClubImage src={item.url} className="gallery-img" />
            </a>}
            <figcaption>{item.caption ?? (item.type === 'IMAGE' ? 'Hình ảnh hoạt động' : 'Video hoạt động')}
              {item.isIllustrative && <span className="badge tone-sand">Minh họa</span>}
              {item.sourceUrl && <a className="text-link" href={item.sourceUrl} {...external}>Nguồn ảnh <ArrowUpRight size={14} /></a>}
            </figcaption>
          </figure>)}</div> : <p className="muted">{MISSING}</p>}
      </section>
      <section id="departments" className="panel"><h2>Các ban</h2>
        {club.departments.length ? <div className="profile-columns">{club.departments.map(department => <article className="inset-card" key={department.name}>
          <h3>{department.name}</h3><p>{department.description}</p>
          {department.roleTags.length > 0 && <p className="small muted">Vai trò · {department.roleTags.map(tag => answerLabel('q8', tag)).join(', ')}</p>}
          {department.skillTags?.length ? <p className="small muted">Kỹ năng · {department.skillTags.map(tag => answerLabel('q3', tag)).join(', ')}</p> : null}
        </article>)}</div> : <p className="muted">{MISSING}</p>}
      </section>
      <section id="join" className="panel"><h2>Thông tin tham gia</h2>
        <div className="profile-columns">
          <div><h3>Lịch và chi phí</h3><p>{formatSchedule(club.schedule)} · {formatFee(club.monthlyFee)}</p>
            {Boolean(club.schedule?.sessions.length) && <ul className="text-list">{club.schedule?.sessions.map(session =>
              <li key={`${session.day}-${session.timeSlot}`}>{formatSession(session)}{session.required ? ' · Bắt buộc' : ' · Tự chọn'}</li>)}</ul>}
          </div>
          <div><h3>Điều kiện tham gia</h3>{list(club.requirements)}</div>
          <div><h3>Thời gian tuyển</h3><p>{recruitment?.period ?? MISSING}</p><h3 className="mt-4">Đối tượng</h3><p>{recruitment?.targetAudience ?? MISSING}</p></div>
          <div><h3>Tiêu chí tuyển</h3>{list(recruitment?.criteria ?? [])}</div>
          <div><h3>Liên kết chính thức</h3>
            {recruitment?.fanpageUrl && <a className="text-link" href={recruitment.fanpageUrl} {...external}>Fanpage <ArrowUpRight size={15} /></a>}
            {recruitment?.applicationUrl && <a className="text-link" href={recruitment.applicationUrl} {...external}>Đăng ký trên trang CLB <ArrowUpRight size={15} /></a>}
            {!recruitment?.fanpageUrl && !recruitment?.applicationUrl && <p className="muted">{MISSING}</p>}
          </div>
        </div>
      </section>
      <section id="reviews" className="panel"><h2>Đánh giá thành viên</h2>
        {reviews.length ? <><p>{formatRating(average ?? 0)}/5 · {count} đánh giá được xác minh</p>
          <div className="profile-columns">{reviews.map(review => <article className="inset-card" key={review.id}>
            <h3>{review.reviewerName}</h3><p className="small muted">{review.reviewerRole === 'CURRENT_MEMBER' ? 'Thành viên' : 'Cựu thành viên'} · {formatDate(review.reviewedAt)} · {review.rating}/5</p>
            <p>{review.comment}</p>
          </article>)}</div></> : <div className="notice"><Star size={18} />{NO_REVIEWS}</div>}
      </section>
      <section id="sources" className="panel"><h2>Nguồn thông tin</h2>
        <p>Cập nhật hồ sơ · {formatDate(club.lastUpdatedAt)}</p>
        {!verifiedSources.length && <p className="muted">{NO_SOURCES}</p>}
        {club.sources.length > 0 && <ul className="text-list">{club.sources.map((source, index) => <li key={index}>
          {source.url ? <a className="text-link" href={source.url} {...external}>{source.name} <ArrowUpRight size={15} /></a> : source.name}
          <span className="muted"> · Kiểm tra {formatDate(source.checkedAt)}</span>{source.description && <p>{source.description}</p>}
        </li>)}</ul>}
        <div className="report-block">
          {reportUrl ? <Button variant="outline" asChild><a href={reportUrl} {...external}><Flag size={17} /> Báo cáo thông tin chưa chính xác</a></Button>
            : <Button variant="outline" onClick={() => toast.info('Chức năng báo cáo đang được cấu hình')}><Flag size={17} /> Báo cáo thông tin chưa chính xác</Button>}
          {!reportUrl && <p className="small muted">Chức năng báo cáo đang được cấu hình</p>}
        </div>
      </section>
    </div>
  </div>
}
