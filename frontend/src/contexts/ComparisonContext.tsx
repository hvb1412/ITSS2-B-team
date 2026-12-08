import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { getAllClubs, getClubById, getClubsByIds } from '@/services/catalog'
import { addSelection, COMPARE_LIMIT, restoreComparison } from '@/services/comparison.service'
import { readStorage, writeStorage } from '@/utils/storage'
import type { Club } from '@/types'

const KEY = 'clubcompass:comparison:v1'
const validIds = getAllClubs().map(club => club.id)
type Store = {
  ids: string[]
  clubs: Club[]
  count: number
  canAdd: boolean
  canCompare: boolean
  addClub: (id: string) => void
  removeClub: (id: string) => void
  toggleClub: (id: string) => void
  replaceClub: (previous: string, next: string) => void
  clearComparison: () => void
}
const ComparisonContext = createContext<Store | null>(null)

export function ComparisonProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState(() => restoreComparison(readStorage(KEY), validIds))
  useEffect(() => { writeStorage(KEY, ids) }, [ids])

  function addClub(id: string) {
    const club = getClubById(id)
    if (!club || ids.includes(id)) return
    if (ids.length >= COMPARE_LIMIT) {
      toast.info('Bạn có thể so sánh tối đa 3 CLB.')
      return
    }
    setIds(previous => addSelection(previous, id, validIds))
    toast.success(`Đã thêm ${club.shortName ?? club.name} vào so sánh`)
  }
  const removeClub = (id: string) => setIds(previous => previous.filter(item => item !== id))
  return <ComparisonContext.Provider value={{
    ids, clubs: getClubsByIds(ids), count: ids.length, canAdd: ids.length < COMPARE_LIMIT, canCompare: ids.length >= 2,
    addClub, removeClub, toggleClub: id => { if (ids.includes(id)) removeClub(id); else addClub(id) },
    replaceClub: (previous, next) => setIds(ids => validIds.includes(next) && !ids.includes(next) ? ids.map(id => id === previous ? next : id) : ids),
    clearComparison: () => setIds([]),
  }}>{children}</ComparisonContext.Provider>
}

export function useComparison() {
  const store = useContext(ComparisonContext)
  if (!store) throw new Error('ComparisonProvider is required')
  return store
}
