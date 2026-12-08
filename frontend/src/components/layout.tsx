import { ArrowRight, Compass, Menu, Scale, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useComparison } from '@/contexts/ComparisonContext'
import { Button } from './ui/button'

const nav = [
  { path: '/explore', label: 'Khám phá CLB' },
  { path: '/orientation', label: 'Tìm CLB cho tôi' },
  { path: '/compare', label: 'So sánh' },
]

function Brand({ footer = false }: { footer?: boolean }) {
  return <Link className={`brand${footer ? ' brand--footer' : ''}`} to="/" aria-label="ClubCompass – Trang chủ">
    <span className="brand-icon"><Compass strokeWidth={1.7} size={23} aria-hidden /></span>
    <span>Club<span>Compass</span></span>
  </Link>
}

function Header() {
  const [open, setOpen] = useState(false)
  const { count } = useComparison()
  return <header className="header">
    <div className="wrap header-inner">
      <Brand />
      <nav className={`header-nav${open ? ' header-nav--open' : ''}`} aria-label="Điều hướng chính" id="primary-navigation">
        {nav.map(item => <NavLink key={item.path} to={item.path} onClick={() => setOpen(false)}>
          {item.label}{item.path === '/compare' && count > 0 && <span className="nav-count" aria-label={`${count} CLB đang chọn`}>{count}</span>}
        </NavLink>)}
        <Button className="mobile-header-cta" asChild><Link to="/orientation" onClick={() => setOpen(false)}>Bắt đầu định hướng <ArrowRight /></Link></Button>
      </nav>
      <Button className="desktop-header-cta" asChild><Link to="/orientation">Bắt đầu định hướng <ArrowRight size={17} /></Link></Button>
      <Button variant="outline" size="icon" className="mobile-nav-toggle" aria-label={open ? 'Đóng menu' : 'Mở menu'}
        aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(value => !value)}>
        {open ? <X /> : <Menu />}
      </Button>
    </div>
  </header>
}

function ComparisonBar() {
  const { pathname } = useLocation()
  const comparison = useComparison()
  if (!comparison.count || pathname === '/compare') return null
  return <aside className="comparison-bar" aria-label="CLB đang chọn so sánh">
    <div className="comparison-bar-heading"><Scale size={19} /><strong>So sánh ({comparison.count}/3)</strong></div>
    <div className="comparison-bar-picks">{comparison.clubs.map(club =>
      <span className="pick" key={club.id}>{club.shortName ?? club.name}
        <button type="button" onClick={() => comparison.removeClub(club.id)} aria-label={`Bỏ ${club.name} khỏi so sánh`}><X size={15} /></button>
      </span>)}</div>
    <Button size="sm" variant="ghost" onClick={comparison.clearComparison}>Xóa tất cả</Button>
    {comparison.canCompare ? <Button size="sm" asChild><Link to="/compare">Xem so sánh <ArrowRight size={16} /></Link></Button>
      : <span className="small muted">Chọn thêm 1 CLB</span>}
  </aside>
}

function Footer() {
  return <footer className="footer">
    <div className="wrap">
      <div className="footer-grid">
        <div><Brand footer /><p>La bàn câu lạc bộ sinh viên. Tìm hiểu các cộng đồng và chọn nơi bạn muốn dành thời gian trong những năm đại học.</p></div>
        <div><h2>Khám phá</h2>{nav.map(item => <Link key={item.path} to={item.path}>{item.label}</Link>)}</div>
        <div><h2>Dự án ITSS2</h2><p>かめチーム · Bチーム<br />Đại học Bách khoa Hà Nội</p></div>
      </div>
      <div className="footer-base"><span>ClubCompass · MVP môn học ITSS2</span><span>Hồ sơ demo và ảnh minh họa được ghi chú trong danh mục.</span></div>
    </div>
  </footer>
}

export function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return <>
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    <Header />
    <main id="main-content"><Outlet /></main>
    <Footer />
    <ComparisonBar />
    <Toaster richColors closeButton position="top-center" />
  </>
}
