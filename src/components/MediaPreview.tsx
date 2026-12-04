import { BookOpen } from 'lucide-react'
import { useMediaResource } from '../media/useMediaResource'
import type { Media } from '../models'

export function FullMedia({ item, fallback }: { item?: Media; fallback: string }) {
  const resource = useMediaResource(item)
  if (!item) return <div className="viewer-paper"><BookOpen size={56} strokeWidth={1.1} /><p>{fallback}</p></div>
  if (!resource?.src) return null
  if (item.kind === 'image') return <img src={resource.src} alt={item.alt ?? fallback} />
  return <>
    <video src={resource.src} poster={resource.poster} controls playsInline preload="metadata" aria-label={item.name} onError={event => {
      event.currentTarget.setAttribute('data-video-error', '')
    }} />
    <span className="video-error" role="status">Este navegador no puede reproducir el vídeo. Prueba con un archivo MP4 (H.264) o WebM.</span>
  </>
}
