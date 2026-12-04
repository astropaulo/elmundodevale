import { useEffect, useState } from 'react'
import type { CategoryId } from '../models'

export type Route =
  | { page: 'inicio' | 'mapa' }
  | { page: 'album'; albumId?: string }
  | { page: 'universo'; category: CategoryId }
  | { page: 'universos' }

const categoryIds: CategoryId[] = ['olas', 'cerros', 'curiosidad', 'corazones', 'aves']

function readRoute(): Route {
  const [page, argument] = location.hash.slice(1).split('/')
  switch (page) {
    case 'mapa': return { page }
    case 'album': return { page, albumId: argument }
    case 'universos': return { page }
    case 'universo':
      if (categoryIds.includes(argument as CategoryId)) return { page, category: argument as CategoryId }
  }
  return { page: 'inicio' }
}

export function useRoute() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const update = () => {
      setRoute(readRoute())
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}
