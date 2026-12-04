export type CategoryId = 'olas' | 'cerros' | 'curiosidad' | 'corazones' | 'aves'
export type CuriosityKind = 'Artículo' | 'Ciencia' | 'Libro' | 'Cita' | 'Noticia' | 'Reflexión'
export type Visibility = 'private' | 'public'

export interface Place {
  name: string
  latitude?: number
  longitude?: number
}

export interface Media {
  id: string
  kind: 'image' | 'video'
  name: string
  alt?: string
  url?: string
  thumbnail?: string
  blob?: Blob
}

export interface Memory {
  id: string
  title: string
  description: string
  category: CategoryId
  date: string
  publishedAt?: string
  place?: Place
  albumId?: string
  media: Media[]
  favorite: boolean
  visibility: Visibility
  curiosityKind?: CuriosityKind
  link?: string
  example?: boolean
}

export interface Album {
  id: string
  title: string
}

export interface Journal {
  memories: Memory[]
  albums: Album[]
}

export const curiosityKinds: CuriosityKind[] = ['Artículo', 'Ciencia', 'Libro', 'Cita', 'Noticia', 'Reflexión']

export function newId() {
  if (typeof globalThis.crypto.randomUUID === 'function') return globalThis.crypto.randomUUID()
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

export function localDate() {
  const today = new Date()
  return [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map(value => String(value).padStart(2, '0')).join('-')
}

export function formatDate(date: string, long = false) {
  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric', month: long ? 'long' : 'short', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(date + 'T00:00:00Z'))
}

export function normalize(value: string) {
  return value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function safeLink(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href
  } catch {
    return undefined
  }
}
