import { ArrowRight, ArrowUpRight, Plus, Scale, X } from 'lucide-react'
import { Fragment, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumb, CategoryIcon, Crumb, TextLink } from '@/components/common'
import { Score } from '@/components/recommendations'
import { Button } from '@/components/ui/button'
import { useComparison } from '@/contexts/ComparisonContext'
import { useOrientation } from '@/contexts/OrientationContext'
import { clubPath, getAllClubs, getCategory } from '@/services/catalog'
import { hasRowDifference } from '@/services/comparison.service'
import { getReviewSummary } from '@/services/review.service'
import { formatCommitment, formatDate, formatFee, formatHours, formatRating, formatSchedule, formatSession, MISSING, NO_REVIEWS, NO_SOURCES } from '@/utils/format'
import type { Club, ClubRecommendation } from '@/types'

interface Cell { value: unknown; content: ReactNode }
interface Row { label: string; cell: (club: Club) => Cell }
interface Group { name: string; rows: Row[] }
const cell = (value: unknown, content: ReactNode = MISSING): Cell => ({ value, content })
const textCell = (value: string | null, missing = MISSING) => cell(value, value || missing)
const listCell = (values: string[]) => cell(values.length ? values : null,
  values.length ? <ul className="text-list">{values.map(value => <li key={value}>{value}</li>)}</ul> : MISSING)
const external = { target: '_blank', rel: 'noopener noreferrer' }
const sections: Group[] = [
  { name: 'Thông tin cơ bản', rows: [
    { label: 'Tên CLB', cell: club => textCell(club.name) },
    { label: 'Lĩnh vực', cell: club => textCell(getCategory(club.category)?.name ?? null) },
    { label: 'Mô tả', cell: club => textCell(club.description) },
  ] },
  { name: 'Trải nghiệm', rows: [
    { label: 'Hoạt động', cell: club => listCell(club.activities.map(item => item.name)) },
    { label: 'Các ban', cell: club => listCell(club.departments.map(item => item.name)) },
    { label: 'Lợi ích', cell: club => listCell(club.benefits) },
    { label: 'Thành tích', cell: club => listCell(club.achievements) },
  ] },
  { name: 'Điều kiện tham gia', rows: [
    { label: 'Lịch sinh hoạt', cell: club => {
      const schedule = club.schedule
      if (!schedule || schedule.type === 'UNKNOWN') return cell(null)
      return cell(schedule, <>{formatSchedule(schedule)}{schedule.sessions.length > 0 && <ul className="text-list mt-2">
        {schedule.sessions.map(session => <li key={`${session.day}:${session.timeSlot}`}>{formatSession(session)}{session.required ? ' · Bắt buộc' : ''}</li>)}
      </ul>}</>)
    } },
    { label: 'Chi phí', cell: club => cell(club.monthlyFee, formatFee(club.monthlyFee)) },
    { label: 'Thời gian mỗi tuần', cell: club => cell(club.weeklyHours, formatHours(club.weeklyHours)) },
    { label: 'Mức cam kết', cell: club => cell(club.commitmentLevel, formatCommitment(club.commitmentLevel)) },
    { label: 'Yêu cầu tham gia', cell: club => listCell(club.requirements) },
  ] },
  { name: 'Tuyển thành viên', rows: [
    { label: 'Thời gian tuyển', cell: club => textCell(club.recruitment?.period ?? null) },
    { label: 'Đối tượng', cell: club => textCell(club.recruitment?.targetAudience ?? null) },
    { label: 'Tiêu chí', cell: club => listCell(club.recruitment?.criteria ?? []) },
    { label: 'Liên kết chính thức', cell: club => {
      const links = [['Fanpage', club.recruitment?.fanpageUrl], ['Đăng ký', club.recruitment?.applicationUrl]].filter(([, url]) => url)
      return links.length ? cell(links, <ul className="text-list">{links.map(([label, url]) =>
        <li key={label}><a className="text-link" href={url ?? undefined} {...external}>{label} <ArrowUpRight size={14} /></a></li>)}</ul>) : cell(null)
    } },
  ] },
  { name: 'Đánh giá', rows: [
    { label: 'Điểm trung bình', cell: club => {
      const { average } = getReviewSummary(club.id)
      return cell(average, average === null ? NO_REVIEWS : `${formatRating(average)}/5`)
    } },
    { label: 'Số lượt đánh giá', cell: club => {
      const { count } = getReviewSummary(club.id)
      return cell(count, `${count} đánh giá đã xác minh`)
    } },
    { label: 'Nhận xét gần đây', cell: club => {
      const { latest } = getReviewSummary(club.id)
      return latest ? cell(latest.comment, <blockquote>“{latest.comment}”<footer>{latest.reviewerName} · {formatDate(latest.reviewedAt)}</footer></blockquote>) : cell(null, NO_REVIEWS)
    } },
  ] },
  { name: 'Độ cập nhật', rows: [
    { label: 'Nguồn thông tin', cell: club => {
      if (!club.sources.length) return cell(null, NO_SOURCES)
      return cell(club.sources, <>
        {!club.sources.some(source => source.checkedAt) && <p className="muted">{NO_SOURCES}</p>}
        <ul className="text-list">{club.sources.map((source, index) => <li key={index}>
          {source.url ? <a href={source.url} className="text-link" {...external}>{source.name} <ArrowUpRight size={14} /></a> : source.name}
          <p className="small muted">Kiểm tra · {formatDate(source.checkedAt)}</p>
        </li>)}</ul>
      </>)
    } },
    { label: 'Ngày cập nhật', cell: club => cell(club.lastUpdatedAt, formatDate(club.lastUpdatedAt)) },
  ] },
]

function fitRows(results: ClubRecommendation[]): Group {
  const result = (club: Club) => results.find(item => item.clubId === club.id)
  return { name: 'Mức độ phù hợp với bạn', rows: [
    { label: 'Điểm phù hợp', cell: club => {
      const score = result(club)?.finalScore ?? null
      return cell(score, <Score value={score} />)
    } },
    { label: 'Lý do khớp', cell: club => listCell(result(club)?.matchedCriteria ?? []) },
    { label: 'Điều cần cân nhắc', cell: club => {
      const fit = result(club)
      const issues = [...fit?.mismatchedCriteria ?? [], ...fit?.missingInformation ?? []]
      return fit && !issues.length ? cell('no-issues', 'Chưa thấy điều kiện cần cân nhắc') : listCell(issues)
    } },
  ] }
}

export function ComparisonPage() {
  const comparison = useComparison()
  const { completed, results } = useOrientation()
  const [differences, setDifferences] = useState(false)
  const available = getAllClubs().filter(club => !comparison.ids.includes(club.id))
  const groups = completed ? [...sections, fitRows(results)] : sections
  return <div className="wrap page">
    <Breadcrumb><Crumb>So sánh</Crumb></Breadcrumb>
    <div className="page-intro">
      <h1>So sánh câu lạc bộ</h1>
      <p>Đặt từ 2–3 CLB cạnh nhau để xem điểm khác biệt trước khi lựa chọn.</p>
    </div>
    <section className="panel comparison-controls" aria-label="Quản lý CLB đã chọn">
      <div className="section-header">
        <h2 className="flex items-center gap-2"><Scale size={22} /> CLB của bạn <span className="badge tone-sage">{comparison.count}/3</span></h2>
        {comparison.count > 0 && <Button size="sm" variant="ghost" onClick={comparison.clearComparison}>Xóa tất cả</Button>}
      </div>
      <div className="compare-selection">{comparison.clubs.map(club => <div className="compare-pick" key={club.id}>
        <CategoryIcon category={getCategory(club.category)} />
        <div><Link to={clubPath(club)}>{club.name}</Link>
          <label><span className="sr-only">Thay {club.name}</span><select value="" onChange={event => comparison.replaceClub(club.id, event.target.value)}>
            <option value="">Thay CLB</option>{available.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select></label>
        </div>
        <Button size="icon" variant="ghost" aria-label={`Bỏ ${club.name} khỏi so sánh`} onClick={() => comparison.removeClub(club.id)}><X size={17} /></Button>
      </div>)}
      {comparison.canAdd && available.length > 0 && <label className="compare-add">
        <Plus size={18} /><span className="sr-only">Thêm CLB để so sánh</span>
        <select value="" onChange={event => comparison.addClub(event.target.value)}>
          <option value="">Thêm CLB để so sánh</option>{available.map(club => <option key={club.id} value={club.id}>{club.name}</option>)}
        </select>
      </label>}</div>
    </section>
    {!comparison.canCompare ? <div className="empty-state comparison-empty">
      <span className="category-icon tone-sage"><Scale /></span>
      <h2>{comparison.count === 0 ? 'Chọn CLB để bắt đầu' : 'Chọn thêm ít nhất một CLB'}</h2>
      <p>Bạn có thể thêm CLB tại đây hoặc từ danh mục, hồ sơ và kết quả đề xuất.</p>
      <Button asChild><Link to="/explore">Khám phá CLB <ArrowRight size={17} /></Link></Button>
    </div> : <>
      <div className="compare-toolbar">
        <div className="segmented" role="group" aria-label="Chế độ hiển thị">
          <button type="button" aria-pressed={!differences} onClick={() => setDifferences(false)}>Tất cả tiêu chí</button>
          <button type="button" aria-pressed={differences} onClick={() => setDifferences(true)}>Chỉ khác biệt</button>
        </div>
        <TextLink to="/explore">Về danh mục</TextLink>
      </div>
      {differences && <p className="small muted mb-3">Các hàng thiếu thông tin vẫn hiển thị để bạn biết điều gì cần tìm hiểu thêm.</p>}
      <div className="compare-scroll" tabIndex={0} role="region" aria-label="Bảng so sánh câu lạc bộ, có thể cuộn ngang">
        <table className="compare-table">
          <thead><tr><th scope="col">Tiêu chí</th>{comparison.clubs.map(club => <th scope="col" key={club.id}>
            <Link className="text-link" to={clubPath(club)}>{club.name}<ArrowUpRight size={16} /></Link>
            {club.isDemo && <span className="badge tone-sand">Dữ liệu minh họa</span>}
          </th>)}</tr></thead>
          {groups.map(group => {
            const rows = group.rows.map(row => ({ label: row.label, cells: comparison.clubs.map(row.cell) }))
              .filter(row => !differences || hasRowDifference(row.cells.map(cell => cell.value)))
            if (!rows.length) return null
            return <tbody key={group.name}>
              <tr className="compare-group"><th scope="rowgroup" colSpan={comparison.count + 1}>{group.name}</th></tr>
              {rows.map(row => <tr key={row.label}><th scope="row">{row.label}</th>{row.cells.map((cell, index) =>
                <td key={comparison.clubs[index].id} className={cell.value === null ? 'muted' : undefined}><Fragment>{cell.content}</Fragment></td>)}</tr>)}
            </tbody>
          })}
        </table>
      </div>
    </>}
  </div>
}
