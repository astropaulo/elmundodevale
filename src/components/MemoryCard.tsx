import { BookOpen, Heart, MapPin, Play } from 'lucide-react'
import { categories } from '../data/demo'
import { useMediaUrl } from '../media/localMedia'
import { formatDate, type Media, type Memory } from '../models'

export function MediaCover({ media, fallback, className = '' }: { media?: Media; fallback: string; className?: string }) {
  const url = useMediaUrl(media, true)
  return <div className={`media-cover ${className} ${!media ? 'media-text' : ''}`}>
    {media?.kind === 'image' && url && <img src={url} alt={media.alt ?? fallback} loading="lazy" decoding="async" />}
    {media?.kind === 'video' && media.thumbnail && <img src={media.thumbnail} alt="" loading="lazy" decoding="async" />}
    {media?.kind === 'video' && <span className="cover-play"><Play size={22} aria-label="Vídeo" /></span>}
    {!media && <BookOpen size={46} strokeWidth={1.1} aria-hidden="true" />}
  </div>
}

export function Polaroid({ memory, onOpen }: { memory: Memory; onOpen: () => void }) {
  return <button className="polaroid" type="button" aria-label={`Abrir ${memory.title}`} onClick={onOpen}>
    <span className="polaroid-tape" aria-hidden="true" />
    <MediaCover media={memory.media[0]} fallback={memory.title} />
    <span className="polaroid-title">{memory.title}</span>
    <span className="polaroid-meta">{memory.place?.name ?? formatDate(memory.date)}{memory.example && <span aria-label="Ejemplo"> · Ejemplo</span>}</span>
  </button>
}

export function MemoryCard({ memory, onOpen, onFavorite }: { memory: Memory; onOpen: () => void; onFavorite: (memory: Memory) => void }) {
  const category = categories.find(item => item.id === memory.category)
  return <article className={`memory-card ${memory.category}`}>
    <button className="memory-open" type="button" onClick={onOpen} aria-label={`Abrir ${memory.title}`}>
      <MediaCover media={memory.media[0]} fallback={memory.title} />
      <div className="memory-caption">
        <p className="eyebrow">{memory.curiosityKind ?? category?.title}</p>
        <h3>{memory.title}</h3>
        <p className="memory-meta">
          {memory.place && <><MapPin size={13} /> {memory.place.name}<span aria-hidden="true">·</span></>}
          <time dateTime={memory.date}>{formatDate(memory.date)}</time>
        </p>
        {(memory.example || memory.visibility === 'private') && <p className="memory-status">{memory.example ? 'Ejemplo' : 'Privado · en este navegador'}</p>}
      </div>
    </button>
    <button type="button" className={`favorite-button ${memory.favorite ? 'is-favorite' : ''}`} aria-label={memory.favorite ? `Quitar de favoritos: ${memory.title}` : `Añadir a favoritos: ${memory.title}`} aria-pressed={memory.favorite} onClick={() => onFavorite(memory)}>
      <Heart size={18} />
    </button>
  </article>
}
