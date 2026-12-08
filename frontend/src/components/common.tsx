import { ArrowRight, BookOpen, CodeXml, Compass, FlaskConical, HeartHandshake, ImageOff, Languages, Lightbulb, Megaphone, Palette, Scale, Trophy } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState, type ReactNode } from 'react'
import type { Category, Club } from '@/types'
import { useComparison } from '@/contexts/ComparisonContext'
import { cn } from '@/lib/utils'
import { getCategory } from '@/services/catalog'
import { Button } from './ui/button'

const icons = { BookOpen, CodeXml, FlaskConical, HeartHandshake, Languages, Lightbulb, Megaphone, Palette, Trophy }
export function CategoryIcon({ category }: { category?: Category }) {
  const Icon = category && Object.hasOwn(icons, category.icon) ? icons[category.icon as keyof typeof icons] : Compass
  return <span className={cn('category-icon', category && `tone-${category.tone}`)}><Icon size={23} aria-hidden /></span>
}

export function CategoryBadge({ club }: { club: Club }) {
  const category = getCategory(club.category)
  return <span className={cn('badge', category && `tone-${category.tone}`)}>{category?.name ?? 'Chưa có lĩnh vực'}</span>
}

export function ClubImage({ src, alt = '', className, eager = false }: { src?: string; alt?: string; className?: string; eager?: boolean }) {
  const [failedSource, setFailedSource] = useState<string>()
  return src && failedSource !== src
    ? <img className={className} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailedSource(src)} />
    : <div className={cn('image-fallback', className)} role={alt ? 'img' : undefined} aria-label={alt || undefined}><ImageOff aria-hidden /></div>
}

export function CompareButton({ club, compact = false }: { club: Club; compact?: boolean }) {
  const { ids, canAdd, toggleClub } = useComparison()
  const selected = ids.includes(club.id)
  return <Button variant={selected ? 'ghost' : 'outline'} size={compact ? 'icon' : 'default'} className={selected ? 'is-selected' : undefined}
    aria-pressed={selected} aria-label={`${selected ? 'Bỏ' : 'Thêm'} ${club.name} ${selected ? 'khỏi' : 'vào'} so sánh`}
    title={selected ? 'Bỏ khỏi so sánh' : canAdd ? 'Thêm vào so sánh' : 'Đã chọn tối đa 3 CLB'}
    onClick={() => toggleClub(club.id)}>
    <Scale size={18} />{!compact && (selected ? 'Đã chọn so sánh' : 'Thêm vào so sánh')}
  </Button>
}

export function Breadcrumb({ children }: { children: ReactNode }) {
  return <nav aria-label="Đường dẫn" className="breadcrumb"><Link to="/">Trang chủ</Link>{children}</nav>
}
export function Crumb({ children, to }: { children: ReactNode; to?: string }) {
  return <><span aria-hidden>/</span>{to ? <Link to={to}>{children}</Link> : <span aria-current="page">{children}</span>}</>
}

export function EmptyState({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return <div className="empty-state">
    <span className="category-icon tone-sage"><Compass aria-hidden /></span>
    <h2>{title}</h2>
    {text && <p>{text}</p>}
    {children}
  </div>
}

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link className="text-link" to={to}>{children}<ArrowRight size={17} aria-hidden /></Link>
}
