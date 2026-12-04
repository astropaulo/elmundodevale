import { useEffect, useState } from 'react'
import type { Media } from '../models'
import { mediaProvider, type MediaResource, type MediaView } from './provider'

export function useMediaResource(media?: Media, view: MediaView = 'full') {
  const [current, setCurrent] = useState<{ media: Media; view: MediaView; resource: MediaResource }>()
  useEffect(() => {
    if (!media) return
    let active = true
    let resource: MediaResource | undefined
    async function resolve(item: Media) {
      try {
        const resolved = await mediaProvider.resolve(item, view)
        if (!active) {
          resolved.release?.()
          return
        }
        resource = resolved
        setCurrent({ media: item, view, resource })
      } catch {
        if (active) setCurrent(undefined)
      }
    }
    void resolve(media)
    return () => {
      active = false
      resource?.release?.()
    }
  }, [media, view])
  return current?.media === media && current?.view === view ? current.resource : undefined
}
