import { FolderOpen, Plus } from 'lucide-react'
import { GuideRail } from '../components/GuideRail'
import { Birds, UniverseIcon, Waves } from '../components/Artwork'
import { MemoryCard } from '../components/MemoryCard'
import { UniverseTiles } from '../components/UniverseTiles'
import { categories } from '../data/demo'
import { demoAsset } from '../media/assets'
import type { Album, CategoryId, Memory } from '../models'

export function UniversesPage() {
  return <main className="inner-page shell-width worlds-page" id="contenido">
    <div className="page-heading"><div><h1>Mis universos</h1><p>Del fondo del mar a una página de un libro.</p></div></div>
    <UniverseTiles />
  </main>
}

interface Props {
  category: CategoryId
  memories: Memory[]
  albums: Album[]
  onOpen: (id: string, sequence: string[]) => void
  onFavorite: (memory: Memory) => void
  onNew: () => void
}

export function UniversePage({ category, memories, albums, onOpen, onFavorite, onNew }: Props) {
  const info = categories.find(item => item.id === category)!
  const cover = demoAsset(`${info.cover}.webp`)
  const selection = memories.filter(memory => memory.category === category)
  const ids = selection.map(memory => memory.id)
  return <main className={`universe-page ${category}`} id="contenido">
    <div className="shell-width">
      <a href="#universos" className="text-link breadcrumb">Mis universos</a>
      <section className="universe-heading">
        <div>
          <span className="universe-emblem"><UniverseIcon category={category} size={43} /></span>
          <h1>{info.title}</h1>
          <p className="universe-intro">{info.intro}</p>
          <p>{info.description}</p>
        </div>
        <figure className="universe-cover">
          {cover ? <>
            <img src={cover} alt="" />
            <figcaption>Imagen de ejemplo</figcaption>
          </> : <div className="universe-illustration"><UniverseIcon category={category} size={94} /></div>}
          {category === 'aves' && cover && <Birds className="universe-birds" />}
        </figure>
      </section>
      <section className="universe-memories">
        <div className="section-bar">
          <h2>{{ olas: 'Postales de agua salada', cerros: 'Rutas y aventuras', curiosidad: 'Notas al margen', corazones: 'La colección', aves: 'Lo que pasa en el cielo' }[category]}</h2>
          <button type="button" className="text-button" onClick={onNew}><Plus size={18} /> Nuevo recuerdo</button>
        </div>
        {category === 'cerros' && <div className="adventure-links">
          {albums.filter(album => selection.some(memory => memory.albumId === album.id)).map(album => <a href={`#album/${album.id}`} className="button outline-button" key={album.id}><FolderOpen size={17} /> {album.title}</a>)}
        </div>}
        {selection.length ? <div className={`memory-mosaic universe-grid ${category}`}>
          {selection.map(memory => <MemoryCard key={memory.id} memory={memory} onOpen={() => onOpen(memory.id, ids)} onFavorite={onFavorite} />)}
        </div> : <p className="empty-note">Este rincón está esperando su primer recuerdo público.</p>}
      </section>
      <GuideRail category={category} />
    </div>
    {category === 'olas' && <Waves className="universe-waves" />}
  </main>
}
