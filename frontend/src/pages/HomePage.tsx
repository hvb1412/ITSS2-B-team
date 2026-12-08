import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Compass, HeartHandshake, Lightbulb, Search, Sparkles, Users } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { FormEvent } from 'react'
import { CategoryIcon, TextLink } from '@/components/common'
import { ClubCard } from '@/components/ClubCard'
import { Button } from '@/components/ui/button'
import { categories, getAllClubs, getClubsByCategory } from '@/services/catalog'
import { NEEDS } from '@/services/club.service'

const needIcons = [Lightbulb, Users, Sparkles, HeartHandshake, CalendarDays]

export function HomePage() {
  const navigate = useNavigate()
  const clubs = getAllClubs()
  const featured = clubs.filter(club => club.featured).slice(0, 6)
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim()
    navigate(query ? `/explore?${new URLSearchParams({ q: query })}` : '/explore')
  }

  return <>
    <div className="wrap home-intro">
      <section className="home-hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow"><Compass size={17} aria-hidden /> La bàn câu lạc bộ sinh viên</p>
          <h1 id="hero-title">Đại học không chỉ<br className="hero-break" /> có <em>giảng đường.</em></h1>
          <h2>Tìm cộng đồng phù hợp với hành trình của bạn.</h2>
          <p>Khám phá các câu lạc bộ, tìm hiểu hoạt động và chọn nơi bạn muốn dành thời gian trong những năm tháng đại học.</p>
          <div className="hero-actions">
            <Button asChild variant="light" size="lg"><Link to="/explore">Khám phá các CLB <ArrowRight size={18} /></Link></Button>
            <Button asChild variant="outline" size="lg" className="hero-secondary"><Link to="/orientation">Tìm CLB cho tôi <ArrowUpRight size={18} /></Link></Button>
          </div>
        </div>
        <figure className="hero-photo">
          <img src="/images/campus.webp" alt="Nhóm sinh viên cùng trao đổi bên bàn học ngoài sân trường" fetchPriority="high" />
          <figcaption>Ảnh minh họa đời sống sinh viên</figcaption>
        </figure>
      </section>
      <form className="home-search" role="search" aria-label="Tìm nhanh câu lạc bộ" onSubmit={search}>
        <Search aria-hidden size={22} />
        <input aria-label="Bạn muốn tìm câu lạc bộ nào?" name="q" placeholder="Bạn muốn tìm câu lạc bộ nào?" />
        <Button type="submit">Tìm kiếm <ArrowRight size={17} /></Button>
      </form>
    </div>

    <section className="wrap home-section category-section" aria-labelledby="category-title">
      <div className="section-header">
        <div><h2 id="category-title">Khám phá theo lĩnh vực</h2><p>Tìm những cộng đồng có chung mối quan tâm với bạn.</p></div>
        <TextLink to="/explore">Xem tất cả CLB</TextLink>
      </div>
      <div className="category-grid">
        {categories.map(category => <Link className="category-card" to={`/explore?category=${category.id}`} key={category.id}>
          <CategoryIcon category={category} />
          <div><h3>{category.name}</h3><p>{getClubsByCategory(category.id).length} CLB</p></div>
          <ArrowUpRight className="category-arrow" size={16} aria-hidden />
          <span className="category-description">{category.description}</span>
        </Link>)}
      </div>
    </section>

    <section className="wrap home-section" aria-labelledby="featured-title">
      <div className="section-header">
        <div><h2 id="featured-title">CLB đáng khám phá</h2><p>Từ dự án thực tế đến những buổi giao lưu, mỗi CLB có một cách để bạn bắt đầu.</p></div>
        <TextLink to="/explore">Mở danh mục</TextLink>
      </div>
      <div className="club-grid featured-grid">{(featured.length >= 4 ? featured : clubs.slice(0, 4)).map(club => <ClubCard key={club.id} club={club} />)}</div>
    </section>

    <section className="wrap home-section" aria-labelledby="needs-title">
      <div className="needs-panel">
        <div><h2 id="needs-title">Bạn muốn làm gì khi tham gia CLB?</h2><p>Chọn một điều bạn quan tâm để xem các CLB liên quan.</p></div>
        <div className="needs-links">{NEEDS.map((need, index) => {
          const Icon = needIcons[index]
          return <Link to={`/explore?need=${need.id}`} className="chip" key={need.id} aria-label={need.description}><Icon size={17} />{need.label}<ArrowUpRight size={14} /></Link>
        })}</div>
      </div>
    </section>

    <section className="wrap home-section home-guide" aria-labelledby="guide-title">
      <div>
        <h2 id="guide-title">Từ tò mò đến lựa chọn</h2>
        <ol className="guide-steps">
          <li><Compass size={20} /><div><h3>Khám phá hoặc xác định mong muốn</h3><p>Duyệt danh mục hoặc bắt đầu bài khảo sát.</p></div></li>
          <li><Search size={20} /><div><h3>Tìm hiểu những CLB phù hợp</h3><p>Xem hoạt động, lịch và điều kiện tham gia.</p></div></li>
          <li><ArrowDown size={20} /><div><h3>So sánh và đưa ra lựa chọn</h3><p>Đặt tối đa ba CLB cạnh nhau.</p></div></li>
        </ol>
      </div>
      <aside className="orientation-promo">
        <span className="category-icon tone-sand"><Compass /></span>
        <h2>Bạn chưa biết bắt đầu từ đâu?</h2>
        <p>16 câu hỏi về sở thích, mục tiêu và điều kiện tham gia sẽ giúp bạn biết CLB nào đáng tìm hiểu.</p>
        <Button asChild><Link to="/orientation">Tìm CLB phù hợp với tôi <ArrowRight size={18} /></Link></Button>
      </aside>
    </section>
  </>
}
