import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Footer, Header } from './components/Layout'
import { Home } from './pages/Home'
import { useRoute } from './hooks/useRoute'
import { demoJournal } from './data/demo'
import type { Album, CategoryId, Journal, Memory } from './models'
import { journalRepository } from './storage/indexedDb'
import type { JournalRepository } from './storage/repository'

const AlbumPage = lazy(() => import('./pages/AlbumPage').then(module => ({ default: module.AlbumPage })))
const UniversePage = lazy(() => import('./pages/UniversePage').then(module => ({ default: module.UniversePage })))
const UniversesPage = lazy(() => import('./pages/UniversePage').then(module => ({ default: module.UniversesPage })))
const MapPage = lazy(() => import('./pages/MapPage').then(module => ({ default: module.MapPage })))
const Editor = lazy(() => import('./components/Editor').then(module => ({ default: module.Editor })))
const Viewer = lazy(() => import('./components/Viewer').then(module => ({ default: module.Viewer })))

type Modal = { type: 'viewer'; id: string; sequence: string[] } | { type: 'editor'; existing?: Memory; category?: CategoryId; albumId?: string }

export function App({ repository = journalRepository }: { repository?: JournalRepository }) {
  const route = useRoute()
  const [journal, setJournal] = useState<Journal>(demoJournal)
  const [modal, setModal] = useState<Modal>()
  const [toast, setToast] = useState('')
  const [storageError, setStorageError] = useState(false)
  const [randomId, setRandomId] = useState('')
  const channel = useRef<BroadcastChannel>(null)
  const publicMemories = journal.memories.filter(memory => memory.visibility === 'public')
  const viewed = modal?.type === 'viewer' ? journal.memories.find(memory => memory.id === modal.id) : undefined
  const viewerSequence = modal?.type === 'viewer'
    ? modal.sequence.filter(id => journal.memories.some(memory => memory.id === id))
    : []
  const viewedIndex = viewed ? viewerSequence.indexOf(viewed.id) : -1

  useEffect(() => {
    let active = true
    const updates = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('el-mundo-de-vale') : null
    channel.current = updates
    function refresh() {
      repository.list().then(value => {
        if (active) { setJournal(value); setStorageError(false) }
      }).catch(() => { if (active) setStorageError(true) })
    }
    refresh()
    updates?.addEventListener('message', refresh)
    return () => { active = false; updates?.close(); channel.current = null }
  }, [repository])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3800)
    return () => window.clearTimeout(timer)
  }, [toast])

  async function refresh() {
    channel.current?.postMessage('changed')
    try {
      setJournal(await repository.list())
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  const openMemory = (id: string, sequence: string[]) => setModal({ type: 'viewer', id, sequence })
  const close = () => setModal(undefined)
  const openNew = (albumId?: string) => setModal({ type: 'editor', category: route.page === 'universo' ? route.category : undefined, albumId })
  function openRandom() {
    const scope = route.page === 'album'
      ? journal.memories.filter(memory => !route.albumId || memory.albumId === route.albumId)
      : publicMemories
    const options = scope.filter(memory => memory.id !== randomId)
    const pool = options.length ? options : scope
    if (!pool.length) { setToast('Todavía no hay recuerdos para elegir.'); return }
    const memory = pool[Math.floor(Math.random() * pool.length)]
    setRandomId(memory.id)
    openMemory(memory.id, scope.map(item => item.id))
  }

  async function favorite(memory: Memory) {
    try {
      await repository.setFavorite(memory.id, !memory.favorite)
      await refresh()
      setToast(memory.favorite ? 'Quitado de favoritos.' : 'Guardado en favoritos.')
    } catch {
      setToast('No se pudo actualizar el favorito.')
    }
  }

  async function save(memory: Memory, album?: Album) {
    const previous = journal.memories.find(item => item.id === memory.id)
    const isNewPublication = memory.visibility === 'public' && previous?.visibility !== 'public'
    await repository.save({ ...memory, publishedAt: isNewPublication ? new Date().toISOString() : previous?.publishedAt }, album)
    await refresh()
    close()
    if (route.page !== 'album' || route.albumId !== memory.albumId) location.hash = memory.albumId ? `album/${memory.albumId}` : 'album'
    setToast(modal?.type === 'editor' && modal.existing ? 'Cambios guardados.' : 'Recuerdo guardado en este navegador.')
  }

  async function remove() {
    if (!viewed) return
    await repository.remove(viewed.id)
    await refresh()
    close()
    setToast('Recuerdo eliminado.')
  }

  return <>
    <a className="skip-link" href="#contenido" onClick={event => {
      event.preventDefault()
      const content = document.getElementById('contenido')
      content?.setAttribute('tabindex', '-1')
      content?.focus()
    }}>Saltar al contenido</a>
    <Header route={route} onNew={() => openNew(route.page === 'album' ? route.albumId : undefined)} />
    {storageError && <p className="storage-warning" role="alert">No podemos leer el almacenamiento de este navegador. Comprueba que permite guardar datos de sitios.</p>}
    <Suspense fallback={<p className="page-loading shell-width" role="status">Abriendo el cuaderno…</p>}>
      {route.page === 'inicio' && <main id="contenido"><Home memories={publicMemories} onOpen={openMemory} onRandom={openRandom} /></main>}
      {route.page === 'universos' && <UniversesPage />}
      {route.page === 'universo' && <UniversePage key={route.category} category={route.category} memories={publicMemories} albums={journal.albums} onOpen={openMemory} onFavorite={favorite} onNew={() => openNew()} />}
      {route.page === 'album' && <AlbumPage key={route.albumId ?? 'all-albums'} albumId={route.albumId} journal={journal} onOpen={openMemory} onFavorite={favorite} onNew={openNew} onRandom={openRandom} />}
      {route.page === 'mapa' && <MapPage memories={publicMemories} albums={journal.albums} onOpen={openMemory} />}
    </Suspense>
    <Footer onRandom={openRandom} />
    <Suspense fallback={modal && <div className="toast" role="status">Abriendo…</div>}>
      {modal?.type === 'editor' && <Editor key={modal.existing?.id ?? 'nuevo'} existing={modal.existing} category={modal.category} albumId={modal.albumId} albums={journal.albums} onSave={save} onClose={close} />}
      {viewed && <Viewer memory={viewed} albums={journal.albums} previous={viewerSequence[viewedIndex - 1]} next={viewerSequence[viewedIndex + 1]} onNavigate={id => openMemory(id, viewerSequence)} onClose={close} onFavorite={favorite} onEdit={() => setModal({ type: 'editor', existing: viewed })} onDelete={remove} />}
    </Suspense>
    <div className={toast ? 'toast' : 'sr-only'} role="status" aria-live="polite">{toast}</div>
  </>
}
