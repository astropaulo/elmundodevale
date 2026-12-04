import { ChevronLeft, ChevronRight, Heart, MapPin, Pencil, Play, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { categories } from '../data/demo'
import { useMediaUrl } from '../media/localMedia'
import { formatDate, safeLink, type Album, type Media, type Memory } from '../models'
import { Dialog } from './Dialog'
import { FullMedia } from './MediaPreview'

function Thumbnail({ item, selected, onSelect }: { item: Media; selected: boolean; onSelect: () => void }) {
  const url = useMediaUrl(item, true)
  const image = item.kind === 'image' ? url : item.thumbnail
  return <button type="button" onClick={onSelect} aria-pressed={selected} aria-label={`Ver ${item.alt ?? item.name}`}>
    {image ? <img src={image} alt="" loading="lazy" /> : <Play size={19} />}
    {item.kind === 'video' && image && <Play size={13} className="thumbnail-play" />}
  </button>
}

interface Props {
  memory: Memory
  albums: Album[]
  previous?: string
  next?: string
  onNavigate: (id: string) => void
  onClose: () => void
  onFavorite: (memory: Memory) => void
  onEdit: () => void
  onDelete: () => Promise<void>
}

export function Viewer({ memory, albums, previous, next, onNavigate, onClose, onFavorite, onEdit, onDelete }: Props) {
  const [mediaIndex, setMediaIndex] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const [confirm, setConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    setMediaIndex(0); setConfirm(false); setError('')
    heading.current?.closest('dialog')?.scrollTo(0, 0)
  }, [memory.id])
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (confirm || deleting || event.target instanceof HTMLVideoElement) return
      const target = event.key === 'ArrowLeft' ? previous : event.key === 'ArrowRight' ? next : undefined
      if (target) { event.preventDefault(); onNavigate(target) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [previous, next, onNavigate, confirm, deleting])
  const album = albums.find(item => item.id === memory.albumId)
  const external = memory.link && safeLink(memory.link)
  async function remove() {
    setDeleting(true)
    try {
      await onDelete()
    } catch {
      setError('No se pudo eliminar el recuerdo. Inténtalo de nuevo.')
    } finally {
      setDeleting(false)
    }
  }
  return <Dialog titleId="viewer-title" className="viewer-dialog" locked={deleting} onClose={onClose}>
    <div className="viewer-grid">
      <div className="viewer-gallery">
        <div className="viewer-visual"><FullMedia key={memory.media[mediaIndex]?.id ?? memory.id} item={memory.media[mediaIndex] ?? memory.media[0]} fallback={memory.title} /></div>
        {memory.media.length > 1 && <div className="viewer-thumbnails" aria-label="Fotografías y vídeos">{memory.media.map((item, index) => <Thumbnail key={item.id} item={item} selected={index === mediaIndex} onSelect={() => setMediaIndex(index)} />)}</div>}
      </div>
      <div className="viewer-description">
        <div className="viewer-navigation">
          <button type="button" className="icon-button" aria-label="Recuerdo anterior" disabled={!previous || confirm} onClick={() => previous && onNavigate(previous)}><ChevronLeft size={21} /></button>
          <button type="button" className="icon-button" aria-label="Recuerdo siguiente" disabled={!next || confirm} onClick={() => next && onNavigate(next)}><ChevronRight size={21} /></button>
        </div>
        <p className="eyebrow">{memory.curiosityKind ?? categories.find(item => item.id === memory.category)?.title}</p>
        <h2 id="viewer-title" ref={heading}>{memory.title}</h2>
        <p className="memory-meta"><time dateTime={memory.date}>{formatDate(memory.date, true)}</time></p>
        {memory.place && <p className="memory-meta"><MapPin size={15} /> {memory.place.name}</p>}
        <p className="viewer-story">{memory.description}</p>
        {external && <a className="text-link" href={external} target="_blank" rel="noreferrer">Abrir enlace guardado</a>}
        {album && <p><a href={`#album/${album.id}`} className="text-link" onClick={onClose}>{album.title}</a></p>}
        <p className="memory-status">{memory.example ? 'Contenido de ejemplo' : memory.visibility === 'private' ? 'Privado · guardado en este navegador' : 'Público en este cuaderno local'}</p>
        <div className="viewer-actions">
          <button type="button" className="text-button favorite-filter" aria-pressed={memory.favorite} onClick={() => onFavorite(memory)}><Heart size={17} /> {memory.favorite ? 'Favorito' : 'Añadir a favoritos'}</button>
          <button type="button" className="text-button" onClick={onEdit} disabled={confirm}><Pencil size={16} /> Editar</button>
          <button type="button" className="text-button" onClick={() => setConfirm(true)} disabled={confirm}><Trash2 size={16} /> Eliminar</button>
        </div>
        {confirm && <section className="delete-confirm">
          <p>¿Eliminar «{memory.title}» y sus archivos de este navegador?</p>
          <div className="form-actions"><button type="button" className="button outline-button" onClick={() => { setConfirm(false); setError('') }} disabled={deleting}>Cancelar</button><button type="button" className="button danger-button" onClick={remove} disabled={deleting}>{deleting ? 'Eliminando…' : 'Eliminar recuerdo'}</button></div>
        </section>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
    </div>
  </Dialog>
}
