import { BookOpen, Crosshair, Globe2, MapPin, Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { MediaCover } from '../components/MemoryCard'
import { asset } from '../media/assets'
import type { Album, Memory } from '../models'

type Center = { x: number; y: number }
type Camera = Center & { zoom: number }
type Site = Center & { name: string; key: string; memories: Memory[] }

const chile: Camera = { x: 1110, y: 1240, zoom: 3.7 }
const world: Camera = { x: 1800, y: 900, zoom: 0.55 }
const mapWidth = 1440
const mapHeight = 1000

function collectSites(memories: Memory[]) {
  const byPlace = new Map<string, Site>()
  for (const memory of memories) {
    const place = memory.place
    if (place?.latitude == null || place.longitude == null) continue
    const key = [place.latitude, place.longitude].map(value => value.toFixed(4)).join(',')
    const existing = byPlace.get(key)
    if (existing) existing.memories.push(memory)
    else byPlace.set(key, { name: place.name, key, x: (place.longitude + 180) * 10, y: (90 - place.latitude) * 10, memories: [memory] })
  }
  return [...byPlace.values()]
}

export function MapPage({ memories, albums, onOpen }: { memories: Memory[]; albums: Album[]; onOpen: (id: string, sequence: string[]) => void }) {
  const [land, setLand] = useState<string[]>([])
  const [mapError, setMapError] = useState(false)
  const sites = collectSites(memories)
  const [selected, setSelected] = useState('')
  const [camera, setCamera] = useState<Camera>(chile)
  const [dragging, setDragging] = useState(false)
  const details = sites.find(site => site.key === selected)
  const drag = useRef<{ origin: Center; camera: Camera } | null>(null)
  useEffect(() => {
    const request = new AbortController()
    fetch(asset('mapa-natural-earth.json'), { signal: request.signal }).then(response => {
      if (!response.ok) throw new Error('Mapa no disponible')
      return response.json()
    }).then(setLand).catch(error => { if (error.name !== 'AbortError') setMapError(true) })
    return () => request.abort()
  }, [])
  const width = mapWidth / camera.zoom
  const height = mapHeight / camera.zoom
  const markerScale = 2.15 / camera.zoom
  const zoomBy = (ratio: number) => setCamera(value => ({ ...value, zoom: Math.max(world.zoom, Math.min(38, value.zoom * ratio)) }))
  const choose = (site: Site) => { setSelected(site.key); setCamera({ x: site.x, y: site.y, zoom: 11 }) }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || (event.target as Element).closest('[role=button]')) return
    drag.current = { origin: { x: event.clientX, y: event.clientY }, camera }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  function move(event: PointerEvent<SVGSVGElement>) {
    if (!drag.current) return
    const frame = event.currentTarget.getBoundingClientRect()
    const previous = drag.current
    const scale = Math.min(frame.width * previous.camera.zoom / mapWidth, frame.height * previous.camera.zoom / mapHeight)
    setCamera({ x: Math.max(0, Math.min(3600, previous.camera.x - (event.clientX - previous.origin.x) / scale)),
      y: Math.max(0, Math.min(1800, previous.camera.y - (event.clientY - previous.origin.y) / scale)), zoom: previous.camera.zoom })
  }

  function stop() { drag.current = null; setDragging(false) }

  return <main className="inner-page shell-width map-page" id="contenido">
    <div className="page-heading"><div><h1>Mi mapa</h1><p>Lugares que se quedaron entre las páginas del álbum.</p></div></div>
    <div className="map-layout">
      <figure className="map-frame" aria-label="Mapa de recuerdos">
        <svg className={dragging ? 'atlas dragging' : 'atlas'} viewBox={`${camera.x - width / 2} ${camera.y - height / 2} ${width} ${height}`} aria-label="Mapa interactivo. Arrastra para desplazarlo o usa los controles." onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}>
          <defs><pattern id="map-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M 50 0 L 0 0 L 0 50" fill="none" stroke="#659c96" strokeWidth="1.4" opacity=".22" /></pattern></defs>
          <g aria-hidden="true">
            <rect width="3600" height="1800" fill="url(#map-grid)" />
            {land.map(path => <path key={path} d={path} fill="#e8e5c8" stroke="#a2af90" strokeWidth={.65 / Math.sqrt(camera.zoom)} fillRule="evenodd" />)}
            <text x="990" y="1220" fill="#4f817c" className="map-label" fontSize="9" textAnchor="middle">OCÉANO PACÍFICO</text>
            <text x="1150" y="1280" fill="#6e755c" className="map-label" fontSize="8" textAnchor="middle" transform="rotate(77 1150 1280)">CORDILLERA DE LOS ANDES</text>
          </g>
          {[...sites].sort((a, b) => Number(a.key === selected) - Number(b.key === selected)).map(site => <g key={site.key} transform={`translate(${site.x} ${site.y}) scale(${markerScale})`} tabIndex={0} role="button" aria-label={`Ver recuerdos en ${site.name}`} aria-pressed={selected === site.key} className={`map-pin ${selected === site.key ? 'selected' : ''}`} onClick={() => choose(site)} onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(site) }
          }}>
            <path d="M0 0C-3 -5 -12 -13 -12 -20a12 12 0 0 1 24 0C12 -13 3 -5 0 0Z" />
            <circle cx="0" cy="-20" r="3.5" fill="#fffaf0" />
          </g>)}
        </svg>
        <div className="map-controls" aria-label="Controles del mapa">
          <button type="button" className="icon-button" aria-label="Acercar mapa" onClick={() => zoomBy(1.38)}><Plus size={18} /></button>
          <button type="button" className="icon-button" aria-label="Alejar mapa" onClick={() => zoomBy(1 / 1.38)}><Minus size={18} /></button>
          <button type="button" className="icon-button" aria-label="Centrar en Chile" onClick={() => setCamera(chile)}><Crosshair size={18} /></button>
          <button type="button" className="icon-button" aria-label="Ver el mundo" onClick={() => setCamera(world)}><Globe2 size={18} /></button>
        </div>
        <figcaption>{mapError ? 'El fondo del mapa no pudo cargarse.' : 'Cartografía de Natural Earth'}</figcaption>
      </figure>
      <section className="map-notebook" aria-label="Lugares y recuerdos">
        <h2>{details ? details.name : 'Lugares del cuaderno'}</h2>
        {details ? <>
          <button type="button" className="text-link" onClick={() => { setSelected(''); setCamera(chile) }}>Ver todos los lugares</button>
          <div className="map-memories">
            {details.memories.map(memory => <div key={memory.id}>
              <button className="map-memory" type="button" aria-label={`Abrir ${memory.title}`} onClick={() => onOpen(memory.id, details.memories.map(item => item.id))}>
                <MediaCover media={memory.media[0]} fallback={memory.title} /><span><strong>{memory.title}</strong>{memory.example && <small>Ejemplo</small>}</span>
              </button>
              {albums.some(album => album.id === memory.albumId) && <a className="text-link map-album" href={`#album/${memory.albumId}`}><BookOpen size={14} /> {albums.find(album => album.id === memory.albumId)?.title}</a>}
            </div>)}
          </div>
        </> : <div className="map-places">
          {sites.map(site => <button className="map-place" type="button" key={site.key} onClick={() => choose(site)}><MapPin size={17} /><span>{site.name}</span><small>{site.memories.length}</small></button>)}
          {!sites.length && <p>Los recuerdos públicos que tengan coordenadas aparecerán aquí.</p>}
        </div>}
      </section>
    </div>
  </main>
}
