import clubData from '@/data/clubs.json'
import categoryData from '@/data/categories.json'
import type { Category, Club } from '@/types'

const clubs = clubData as Club[]
export const categories: Category[] = categoryData
export const getAllClubs = () => clubs
export const getClubBySlug = (slug: string) => clubs.find(club => club.slug === slug)
export const getClubById = (id: string) => clubs.find(club => club.id === id)
export const getClubsByIds = (ids: string[]) => ids.flatMap(id => getClubById(id) ?? [])
export const getClubsByCategory = (id: string) => clubs.filter(club => club.category === id)
export const getCategory = (id: string) => categories.find(category => category.id === id)
export const clubPath = (club: Club) => `/clubs/${club.slug}`
