import { describe, expect, it } from 'vitest'
import { normalizeText } from '@/utils/search'
import { filterClubs, getFilters, searchClubs, sortClubs } from '@/services/club.service'
import { getAllClubs } from '@/services/catalog'
import { profile } from './fixtures'

const run = (query: string) => filterClubs(getAllClubs(), getFilters(new URLSearchParams(query))).map(club => club.id)
describe('catalog search and filters', () => {
  it.each(['Lập trình', '  LAP   TRINH  ', 'xlm'])('finds the tech club from %s', query => {
    expect(searchClubs(query).map(club => club.id)).toContain('c02')
  })
  it('handles Vietnamese đ, category names, descriptions and no results', () => {
    expect(normalizeText(' ĐIỀU phối  ')).toBe('dieu phoi')
    expect(searchClubs('tieng nhat').map(club => club.id)).toContain('c03')
    expect(searchClubs('thể thao').map(club => club.id)).toContain('c07')
    expect(searchClubs('tình huống đời thường kỳ lạ bất khả')).toEqual([])
  })
  it('supports OR within categories and AND with fee and commitment', () => {
    expect(run('category=technology&category=languages&fee=free&commitment=MEDIUM')).toEqual(['c02', 'c04'])
  })
  it('uses the same session for weekday and time', () => {
    expect(run('day=weekday&time=MORNING')).not.toContain('c02')
    expect(run('day=weekend&time=MORNING')).toContain('c02')
    expect(run('day=weekday&time=EVENING')).toContain('c02')
  })
  it('distinguishes flexible schedules, unknown schedules and free costs', () => {
    expect(run('flexible=yes')).toContain('c03')
    expect(run('flexible=yes')).not.toContain('c10')
    expect(run('fee=unknown')).toEqual(['c08', 'c10'])
    expect(run('fee=free')).toEqual(['c02', 'c04', 'c09'])
  })
  it('returns the whole list after clearing filters', () => expect(run('')).toHaveLength(10))
  it('sorts null values last in either fee direction', () => {
    for (const direction of ['fee-low', 'fee-high'] as const) {
      expect(sortClubs(getAllClubs(), direction).slice(-2).every(club => club.monthlyFee === null)).toBe(true)
    }
  })
  it('sorts by verified rating and update date with missing entries last', () => {
    const [a, b, c] = [profile('c01'), profile('c02'), profile('c03')]
    b.lastUpdatedAt = '2026-01-03'
    c.lastUpdatedAt = '2026-01-01'
    expect(sortClubs([a, c, b], 'updated').map(club => club.id)).toEqual(['c02', 'c03', 'c01'])
    expect(sortClubs([a, b, c], 'rating', id => id === a.id ? 4.5 : id === b.id ? 4.8 : null).map(club => club.id)).toEqual(['c02', 'c01', 'c03'])
  })
})
