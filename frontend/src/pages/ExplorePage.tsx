import { ArrowRight, Search, SlidersHorizontal, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Breadcrumb, Crumb, EmptyState } from '@/components/common'
import { ClubCard } from '@/components/ClubCard'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { categories } from '@/services/catalog'
import { FILTER_GROUPS, FILTER_KEYS, filterClubs, getFilters, NEEDS, searchClubs, sortClubs, SORTS, type Filters, type Sort } from '@/services/club.service'

const otherFields = [
  ['day', 'Ngày sinh hoạt'], ['time', 'Khung giờ'], ['flexible', 'Lịch linh hoạt'],
  ['fee', 'Chi phí'], ['commitment', 'Mức cam kết'],
] as const

export function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const sort = Object.keys(SORTS).includes(params.get('sort') ?? '') ? params.get('sort') as Sort : 'name'
  const filters = getFilters(params)
  const results = sortClubs(filterClubs(searchClubs(query), filters), sort)
  const active = FILTER_KEYS.flatMap(key => FILTER_GROUPS[key].filter(([value]) => filters[key].includes(value))
    .map(([value, label]) => ({ key, value, label })))
  const need = NEEDS.find(need => need.id === filters.need)

  function setParam(key: string, value: string, replace = false) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace, preventScrollReset: true })
  }

  function toggle(key: Exclude<keyof Filters, 'need'>, value: string) {
    const next = new URLSearchParams(params)
    if (filters[key].includes(value)) next.delete(key, value)
    else next.append(key, value)
    setParams(next, { preventScrollReset: true })
  }

  function clearFilters() {
    const next = new URLSearchParams(params)
    for (const key of [...FILTER_KEYS, 'need']) next.delete(key)
    setParams(next)
  }

  const filterOptions = <div className="filter-options">
    {otherFields.map(([key, label]) => <fieldset className="filter-group" key={key}>
      <legend>{label}</legend>
      {FILTER_GROUPS[key].map(([value, text]) => <label key={value} className="checkbox-label">
        <input type="checkbox" checked={filters[key].includes(value)} onChange={() => toggle(key, value)} />
        {text}
      </label>)}
    </fieldset>)}
  </div>

  return <div className="wrap page">
    <Breadcrumb><Crumb>Khám phá CLB</Crumb></Breadcrumb>
    <div className="page-intro">
      <h1>Khám phá câu lạc bộ</h1>
      <p>Tìm cộng đồng theo lĩnh vực, lịch sinh hoạt và điều kiện của bạn.</p>
    </div>
    <div className="explore-search" role="search">
      <Search size={20} aria-hidden />
      <input type="search" aria-label="Tìm câu lạc bộ" value={query} placeholder="Tìm theo tên, tên viết tắt hoặc hoạt động…" onChange={event => setParam('q', event.target.value, true)} />
      {query && <Button variant="ghost" size="icon" aria-label="Xóa từ khóa" onClick={() => setParam('q', '')}><X size={18} /></Button>}
    </div>
    <div className="explore-categories" aria-label="Lọc theo lĩnh vực">
      <button type="button" className="chip" aria-pressed={!filters.category.length} onClick={() => setParam('category', '')}>Tất cả lĩnh vực</button>
      {categories.map(category => <button type="button" className="chip" key={category.id} aria-pressed={filters.category.includes(category.id)}
        onClick={() => toggle('category', category.id)}>{category.name}</button>)}
    </div>
    <div className="explore-layout">
      <aside className="filter-panel" aria-label="Bộ lọc">
        <div className="filter-heading"><SlidersHorizontal size={18} /><h2>Bộ lọc</h2></div>
        {filterOptions}
      </aside>
      <section aria-label="Danh sách câu lạc bộ">
        <div className="results-toolbar">
          <p role="status"><strong>{results.length} CLB</strong> <span className="muted">được tìm thấy</span></p>
          <div className="results-actions">
            <div className="mobile-filters"><Sheet trigger={<Button variant="outline" size="sm"><SlidersHorizontal size={17} />Bộ lọc</Button>} title="Bộ lọc CLB">
              {filterOptions}
            </Sheet></div>
            <label className="sort-label"><span className="sr-only">Sắp xếp</span><select value={sort} onChange={event => setParam('sort', event.target.value)}>
              {Object.entries(SORTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select></label>
          </div>
        </div>
        {(active.length > 0 || need) && <div className="active-filters" aria-label="Bộ lọc đang áp dụng">
          {active.map(({ key, value, label }) => <button type="button" className="chip chip-removable" key={`${key}-${value}`} aria-label={`Xóa bộ lọc ${label}`} onClick={() => toggle(key, value)}>{label}<X size={14} /></button>)}
          {need && <button className="chip chip-removable" onClick={() => setParam('need', '')}>{need.label}<X size={14} /></button>}
          <Button variant="ghost" size="sm" onClick={clearFilters}>Xóa bộ lọc</Button>
        </div>}
        {results.length > 0 ? <div className="club-grid explore-grid">{results.map(club => <ClubCard key={club.id} club={club} />)}</div> :
          <EmptyState title="Chưa tìm thấy CLB phù hợp" text="Bạn có thể thử một từ khóa khác hoặc xóa bớt điều kiện.">
            <Button variant="outline" onClick={() => setParams({})}>Xóa từ khóa và bộ lọc <ArrowRight size={17} /></Button>
          </EmptyState>}
      </section>
    </div>
  </div>
}
