export const COMPARE_LIMIT = 3

export function restoreComparison(input: unknown, validIds: string[]) {
  if (!Array.isArray(input)) return []
  return [...new Set<string>(input.filter((id): id is string => typeof id === 'string' && validIds.includes(id)))].slice(0, COMPARE_LIMIT)
}

export function addSelection(ids: string[], id: string, validIds: string[]) {
  if (!validIds.includes(id) || ids.includes(id) || ids.length >= COMPARE_LIMIT) return ids
  return [...ids, id]
}

function canonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalValue).sort((left, right) => JSON.stringify(left).localeCompare(JSON.stringify(right)))
  }
  if (value && typeof value === 'object') {
    const fields = Object.entries(value).sort(([left], [right]) => left.localeCompare(right))
    return Object.fromEntries(fields.map(([key, item]) => [key, canonicalValue(item)]))
  }
  return value
}

export function hasRowDifference(values: unknown[]) {
  if (values.length < 2) return false
  if (values.some(value => value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length))) return true
  return new Set(values.map(value => JSON.stringify(canonicalValue(value)))).size > 1
}
