import { CalendarDays, FolderOpen, Grid2X2, Heart, Layers, Plus, Search, Shuffle } from 'lucide-react'
import { animate } from 'framer-motion/dom/mini'
import { useLayoutEffect, useRef, useState } from 'react'
import { MemoryCard, MediaCover } from '../components/MemoryCard'
import { categories } from '../data/demo'
import { normalize, type Journal, type Memory } from '../models'

type View = 'timeline' | 'mosaic' | 'albums'

interface AlbumPageProps {
  albumId?: string
  journal: Journal
  onOpen: (id: string, sequence: string[]) => void
  onFavorite: (memory: Memory) => void
  onNew: (albumId?: string) => void
  onRandom: () => void
}

export function AlbumPage({ albumId, journal, onOpen, onFavorite, onNew, onRandom }: AlbumPageProps) {
  const [view, setView] = useState<View>('mosaic')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [year, setYear] = useState('')
  const [location, setLocation] = useState('')
  const [favorites, setFavorites] = useState(false)
  const [visibility, setVisibility] = useState('')
  const heading = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!heading.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const movement = animate(heading.current, { opacity: [0, 1], transform: ['translateY(8px)', 'translateY(0)'] }, { duration: .35 })
    return () => movement.stop()
  }, [])
  const album = journal.albums.find(a => a.id === albumId)
  const scope = albumId ? journal.memories.filter(m => m.albumId === albumId) : journal.memories
  const years = Array.from(new Set(scope.map(m => m.date.slice(0, 4)))).sort().reverse()
  const locations = Array.from(new Set(scope.flatMap(m => m.place ? [m.place.name] : []))).sort((a, b) => a.localeCompare(b, 'es'))
  const matches = scope.filter(memory => {
    const memoryAlbum = journal.albums.find(a => a.id === memory.albumId)
    return (!query.trim() || normalize([memory.title, memory.description, memory.place?.name, memoryAlbum?.title].join(' ')).includes(normalize(query.trim())))
      && (!category || memory.category === category)
      && (!year || memory.date.startsWith(year))
      && (!location || memory.place?.name === location)
      && (!favorites || memory.favorite)
      && (!visibility || memory.visibility === visibility)
  })
  const matchingIds = matches.map(memory => memory.id)
  const filterActive = Boolean(query || category || year || location || favorites || visibility)
  const viewingAlbums = view === 'albums' && !albumId
  const cards = (items: Memory[]) => items.map(memory => <MemoryCard key={memory.id} memory={memory} onOpen={() => onOpen(memory.id, matchingIds)} onFavorite={onFavorite} />)
  const views = [{ id: 'mosaic', title: 'Mosaico', icon: Grid2X2 }, { id: 'timeline', title: 'Cronología', icon: CalendarDays }, { id: 'albums', title: 'Álbumes', icon: Layers }] as const
  const clear = () => { setQuery(''); setCategory(''); setYear(''); setLocation(''); setFavorites(false); setVisibility('') }
  return <main className="shell-width inner-page album-page" id="contenido">
    {albumId && <a className="text-link breadcrumb" href="#album">Mi súper álbum</a>}
    <div className="page-heading" ref={heading}>
      <div>
        <h1>{albumId ? album?.title ?? 'Álbum' : 'Mi súper álbum'}</h1>
        <p>{albumId ? 'Un lugar para los recuerdos que cuentan una historia juntos.' : 'Fotografías, vídeos y pequeñas historias para volver a mirar.'}</p>
      </div>
      <div className="page-actions">
        <button type="button" className="button outline-button" onClick={onRandom}><Shuffle size={17} /> Al azar</button>
        {album && <button type="button" className="button" onClick={() => onNew(album.id)}><Plus size={18} /> Añadir recuerdo</button>}
      </div>
    </div>
    {albumId && !album ? <p className="empty-note">Este álbum no está disponible en este navegador.</p> : <>
      <div className="album-toolbar">
        <div className="view-controls" aria-label="Vista del álbum">
          {views.filter(item => !albumId || item.id !== 'albums').map(item => <button type="button" aria-pressed={item.id === view} onClick={() => setView(item.id)} key={item.id}><item.icon size={16} /> {item.title}</button>)}
        </div>
        <button type="button" className="text-button favorite-filter" aria-pressed={favorites} onClick={() => setFavorites(!favorites)}><Heart size={17} /> Favoritos</button>
      </div>
      <div className="filters" aria-label="Filtros del álbum">
        <label className="search-field"><Search size={19} /><span className="sr-only">Buscar recuerdos</span><input type="search" placeholder="Buscar recuerdos" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <label><select aria-label="Categoría" value={category} onChange={event => setCategory(event.target.value)}><option value="">Todas las categorías</option>{categories.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <label><select aria-label="Año" value={year} onChange={event => setYear(event.target.value)}><option value="">Todos los años</option>{years.map(value => <option key={value}>{value}</option>)}</select></label>
        <label><select aria-label="Lugar" value={location} onChange={event => setLocation(event.target.value)}><option value="">Todos los lugares</option>{locations.map(value => <option key={value}>{value}</option>)}</select></label>
        <label><select aria-label="Visibilidad" value={visibility} onChange={event => setVisibility(event.target.value)}><option value="">Públicos y privados</option><option value="private">Privados</option><option value="public">Públicos</option></select></label>
      </div>
      <div className="results-bar"><p aria-live="polite">{matches.length} {matches.length === 1 ? 'recuerdo' : 'recuerdos'}</p>{filterActive && <button className="text-link" type="button" onClick={clear}>Limpiar filtros</button>}</div>
      {viewingAlbums ? <>
        <div className="album-shelves">
          {journal.albums.map(folder => {
            const items = matches.filter(memory => memory.albumId === folder.id)
            if (filterActive && !items.length) return null
            const cover = items.find(item => item.media.length)?.media[0]
            return <a key={folder.id} className="album-folder" href={`#album/${folder.id}`}>
              <MediaCover media={cover} fallback={folder.title} />
              <span className="folder-caption"><FolderOpen size={21} strokeWidth={1.5} /><strong>{folder.title}</strong><small>{items.length} {items.length === 1 ? 'recuerdo' : 'recuerdos'}</small></span>
            </a>
          })}
        </div>
        {matches.some(memory => !memory.albumId) && <section className="loose-memories"><h2>Fuera de los álbumes</h2><div className="memory-mosaic">{cards(matches.filter(memory => !memory.albumId))}</div></section>}
      </> : matches.length > 0 && (view === 'timeline'
        ? <div className="memory-timeline">
          {years.filter(value => matches.some(memory => memory.date.startsWith(value))).map(value => <section key={value}><h2>{value}</h2><div className="memory-mosaic">{cards(matches.filter(memory => memory.date.startsWith(value)))}</div></section>)}
        </div>
        : <div className="memory-mosaic">{cards(matches)}</div>)}
      {matches.length === 0 && (!viewingAlbums || filterActive || !journal.albums.length) && <p className="empty-note">{filterActive ? 'No hay recuerdos que coincidan con estos filtros.' : 'Todavía no hay recuerdos aquí. Puedes guardar el primero.'}</p>}
    </>}
  </main>
}
