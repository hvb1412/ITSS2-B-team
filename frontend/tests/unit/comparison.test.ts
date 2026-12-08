import { describe, expect, it } from 'vitest'
import { addSelection, hasRowDifference, restoreComparison } from '@/services/comparison.service'

describe('comparison state', () => {
  it('allows one through three unique clubs, rejects invalid and excess additions', () => {
    const valid = ['a', 'b', 'c', 'd']
    expect(addSelection([], 'a', valid)).toEqual(['a'])
    expect(addSelection(['a'], 'b', valid)).toEqual(['a', 'b'])
    expect(addSelection(['a', 'b'], 'c', valid)).toEqual(['a', 'b', 'c'])
    expect(addSelection(['a'], 'a', valid)).toEqual(['a'])
    expect(addSelection(['a'], 'x', valid)).toEqual(['a'])
    expect(addSelection(['a', 'b', 'c'], 'd', valid)).toEqual(['a', 'b', 'c'])
  })
  it('restores only valid unique club IDs up to the limit', () => {
    expect(restoreComparison(['old', 2, 'a', 'a', 'b', 'c', 'd'], ['a', 'b', 'c', 'd'])).toEqual(['a', 'b', 'c'])
    expect(restoreComparison({ fake: 0 }, [])).toEqual([])
  })
  it('keeps missing rows and identifies real differences without confusing 0 with missing', () => {
    expect(hasRowDifference([null, null])).toBe(true)
    expect(hasRowDifference([0, null])).toBe(true)
    expect(hasRowDifference([0, 0])).toBe(false)
    expect(hasRowDifference([[], []])).toBe(true)
    expect(hasRowDifference([[{ a: 1, b: 2 }, 'x'], ['x', { b: 2, a: 1 }]])).toBe(false)
  })
})
