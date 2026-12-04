import type { Media } from '../models'

declare const __LOCAL_DEMO_FILES__: string[]

export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path}`
}

export function demoAsset(filename: string) {
  return __LOCAL_DEMO_FILES__.includes(filename) ? asset(`media/${filename}`) : undefined
}

export function photo(name: string, alt: string): Media[] {
  const url = demoAsset(`${name}.webp`)
  return url ? [{ id: name, kind: 'image', name, alt, url, thumbnail: demoAsset(`${name}-mini.webp`) }] : []
}

export function demoVideo(name: string, title: string): Media[] {
  const url = demoAsset(`${name}.mp4`)
  return url ? [{ id: `${name}-video`, kind: 'video', name: title, url, thumbnail: demoAsset(`${name}.webp`) }] : []
}
