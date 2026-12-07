import type { LocationQuery } from 'vue-router'

type LocalizedText = Record<string, string>

export interface BlogPost {
  id: number
  slug: string
  type: string
  title: LocalizedText
  summary?: LocalizedText
  thumbnail?: string
  published_at?: string
}

export interface BlogArticle extends BlogPost {
  content?: LocalizedText
  related_products?: Array<{
    id: number
    slug: string
    title: LocalizedText
    image?: string
    price_amount: string
  }>
}

export function blogFilters(query: LocationQuery) {
  const q = typeof query.search === 'string' ? query.search.trim() : ''
  const page = typeof query.page === 'string' ? Number(query.page) : 1
  return { q, page: Number.isSafeInteger(page) && page > 0 ? page : 1 }
}

export function blogQuery(q: string, page: number) {
  return { search: q || undefined, page: page > 1 ? String(page) : undefined }
}
