import { Camera, MapPin, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { categories, places } from '../data/demo'
import { mediaProvider } from '../media/provider'
import { curiosityKinds, formatDate, localDate, newId, normalize, safeLink, type Album, type CategoryId, type CuriosityKind, type Media, type Memory, type Visibility } from '../models'
import { Dialog } from './Dialog'
import { EditorMedia } from './EditorMedia'
import { FullMedia } from './MediaPreview'

interface Props {
  existing?: Memory
  category?: CategoryId
  albumId?: string
  albums: Album[]
  onClose: () => void
  onSave: (memory: Memory, album?: Album) => Promise<void>
}

export function Editor({ existing, category: defaultCategory, albumId, albums, onClose, onSave }: Props) {
  const [id] = useState(() => existing?.id ?? newId())
  const [title, setTitle] = useState(existing?.title ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [category, setCategory] = useState<CategoryId>(existing?.category ?? defaultCategory ?? 'olas')
  const [date, setDate] = useState(existing?.date ?? localDate())
  const [place, setPlace] = useState(existing?.place?.name ?? '')
  const [lat, setLat] = useState(existing?.place?.latitude?.toString() ?? '')
  const [lng, setLng] = useState(existing?.place?.longitude?.toString() ?? '')
  const [coordinates, setCoordinates] = useState(Boolean(lat && lng))
  const [album, setAlbum] = useState(existing?.albumId ?? albumId ?? '')
  const [albumName, setAlbumName] = useState('')
  const [kind, setKind] = useState<CuriosityKind>(existing?.curiosityKind ?? 'Reflexión')
  const [link, setLink] = useState(existing?.link ?? '')
  const [favorite, setFavorite] = useState(existing?.favorite ?? false)
  const [visibility, setVisibility] = useState<Visibility>(existing?.visibility ?? 'private')
  const [media, setMedia] = useState<Media[]>(existing?.media ?? [])
  const [draft, setDraft] = useState<{ memory: Memory; album?: Album }>()
  const [busy, setBusy] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [fileError, setFileError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const reviewing = Boolean(draft)
  useEffect(() => {
    heading.current?.closest('dialog')?.scrollTo(0, 0)
    if (reviewing) heading.current?.focus({ preventScroll: true })
  }, [reviewing])
  const dialogTitle = draft ? 'Vista previa' : existing ? 'Editar recuerdo' : 'Nuevo recuerdo'
  const matchingPlace = Object.values(places).find(item => normalize(item.name) === normalize(place.trim()))

  async function addFiles(files: FileList) {
    setImporting(true)
    setFileError('')
    const accepted: Media[] = []
    const rejected: string[] = []
    // Decode one image at a time to avoid keeping several large originals in memory.
    for (const file of Array.from(files)) {
      try {
        accepted.push(await mediaProvider.importFile(file))
      } catch (cause) {
        rejected.push(cause instanceof Error ? cause.message : 'No se pudo importar un archivo.')
      }
    }
    setMedia(items => [...items, ...accepted])
    setFileError(rejected.join(' '))
    setImporting(false)
  }

  function moveMedia(id: string, targetId: string) {
    setMedia(items => {
      const from = items.findIndex(item => item.id === id)
      const to = items.findIndex(item => item.id === targetId)
      if (from < 0 || to < 0 || from === to) return items
      const ordered = items.slice()
      const [item] = ordered.splice(from, 1)
      ordered.splice(to, 0, item)
      return ordered
    })
  }

  function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    if (!title.trim()) { setError('Escribe un título.'); return }
    if (album === 'new' && !albumName.trim()) { setError('Escribe un nombre para el álbum.'); return }
    if ((lat || lng) && (!lat || !lng || !place.trim())) {
      setError('Para marcar el lugar en el mapa, escribe el nombre y las dos coordenadas.')
      return
    }
    const url = category === 'curiosidad' && link.trim() ? safeLink(link.trim()) : undefined
    if (category === 'curiosidad' && link.trim() && !url) { setError('Usa un enlace que empiece con https:// o http://.'); return }
    const sameAlbum = albums.find(item => normalize(item.title) === normalize(albumName.trim()))
    const newAlbum = album === 'new' && !sameAlbum ? { id: newId(), title: albumName.trim() } : undefined
    const position = lat && lng
      ? { latitude: Number(lat), longitude: Number(lng) }
      : matchingPlace
    setDraft({
      album: newAlbum,
      memory: {
        id, title: title.trim(), description: description.trim(), date, category, favorite, visibility, media,
        place: place.trim() ? { name: place.trim(), latitude: position?.latitude, longitude: position?.longitude } : undefined,
        albumId: album === 'new' ? newAlbum?.id ?? sameAlbum?.id : album || undefined,
        curiosityKind: category === 'curiosidad' ? kind : undefined,
        link: url,
        example: existing?.example,
      },
    })
  }

  async function save() {
    if (!draft) return
    setBusy(true)
    setError('')
    try {
      await onSave(draft.memory, draft.album)
    } catch (cause) {
      const quota = cause instanceof DOMException && cause.name === 'QuotaExceededError'
      setError(quota ? 'Se agotó el espacio de este navegador. Prueba con archivos más pequeños.' : 'No se pudo guardar el recuerdo. Puedes intentarlo de nuevo.')
      setBusy(false)
    }
  }

  return <Dialog titleId="editor-title" onClose={onClose} locked={busy || importing} className="editor-dialog">
    <header className="editor-heading">
      <h2 id="editor-title" tabIndex={-1} ref={heading}>{dialogTitle}</h2>
      <p>{draft ? 'Así se verá tu recuerdo en el cuaderno.' : 'Modo local. Tus cambios quedan guardados en este navegador.'}</p>
    </header>
    {draft ? <div className="editor-preview">
      <div className="preview-media">{draft.memory.media.map(item => <figure key={item.id}><FullMedia item={item} fallback={draft.memory.title} /></figure>)}</div>
      <p className="eyebrow">{categories.find(item => item.id === category)?.title} {category === 'curiosidad' && ` · ${kind}`}</p>
      <h3>{draft.memory.title}</h3>
      <p className="memory-meta">{formatDate(date, true)}{draft.memory.place && ` · ${draft.memory.place.name}`}</p>
      {draft.memory.description && <p className="viewer-story">{draft.memory.description}</p>}
      {draft.memory.link && <a className="text-link" href={draft.memory.link} target="_blank" rel="noreferrer">Abrir enlace guardado</a>}
      <p className="memory-status">{visibility === 'private' ? 'Privado en el álbum local' : 'Visible en el cuaderno de este navegador'}{favorite && ' · Favorito'}{draft.memory.albumId && ` · ${draft.album?.title ?? albums.find(item => item.id === draft.memory.albumId)?.title ?? ''}`}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button type="button" className="button outline-button" onClick={() => { setDraft(undefined); setError('') }} disabled={busy}>Volver a editar</button><button type="button" className="button" onClick={save} disabled={busy}>{busy ? 'Guardando…' : existing ? 'Guardar cambios' : 'Guardar recuerdo'}</button></div>
    </div> : <form className="editor-form" onSubmit={preview}>
      <label className="file-drop">
        <span className="upload-icon"><Camera size={24} strokeWidth={1.5} /></span>
        <span><strong>Añadir fotos o vídeos</strong><small>Selecciona uno o varios archivos</small></span>
        <Plus size={20} />
        <input type="file" multiple accept="image/*,video/*,.heic,.heif,.mov" onChange={event => {
          if (event.currentTarget.files?.length) void addFiles(event.currentTarget.files)
          event.currentTarget.value = ''
        }} disabled={importing} />
      </label>
      {importing && <p className="memory-meta" role="status">Preparando archivos…</p>}
      {fileError && <p className="form-error" role="alert">{fileError}</p>}
      <EditorMedia media={media} onMove={moveMedia} onRemove={id => setMedia(items => items.filter(item => item.id !== id))} />
      <label>Título<input value={title} onChange={event => setTitle(event.target.value)} placeholder="¿Cómo se llama este recuerdo?" required maxLength={120} /></label>
      <label>Descripción<textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Escribe lo que quieres volver a recordar…" rows={4} maxLength={12000} /></label>
      <div className="form-row">
        <label>Categoría<select aria-label="Categoría" value={category} onChange={event => setCategory(event.target.value as CategoryId)}>{categories.map(item => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
        <label>Fecha<input type="date" value={date} onChange={event => setDate(event.target.value)} required /></label>
      </div>
      {category === 'curiosidad' && <div className="form-row">
        <label>Tipo de curiosidad<select aria-label="Tipo de curiosidad" value={kind} onChange={event => setKind(event.target.value as CuriosityKind)}>{curiosityKinds.map(value => <option key={value}>{value}</option>)}</select></label>
        <label>Enlace externo <small>Opcional</small><input type="url" placeholder="https://" value={link} onChange={event => setLink(event.target.value)} /></label>
      </div>}
      <div className="form-row">
        <label>Lugar <small>Opcional</small><input list="lugares-demo" value={place} onChange={event => setPlace(event.target.value)} placeholder="Por ejemplo, Tunquén" maxLength={120} />
          <datalist id="lugares-demo">{Object.values(places).map(item => <option key={item.name} value={item.name} />)}</datalist>
        </label>
        <label>Álbum <small>Opcional</small><select aria-label="Álbum" value={album} onChange={event => setAlbum(event.target.value)}>
          <option value="">Sin álbum</option>{albums.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}<option value="new">+ Crear un álbum</option>
        </select></label>
      </div>
      {album === 'new' && <label>Nombre del álbum<input value={albumName} onChange={event => setAlbumName(event.target.value)} placeholder="Por ejemplo, Mis primeros volcanes" required maxLength={120} /></label>}
      <button className="text-button coordinate-toggle" type="button" aria-expanded={coordinates} onClick={() => setCoordinates(!coordinates)}><MapPin size={16} /> {coordinates ? 'Ocultar coordenadas' : 'Añadir coordenadas al mapa'}</button>
      {coordinates && <div className="form-row">
        <label>Latitud<input type="number" inputMode="decimal" min="-90" max="90" step="any" value={lat} onChange={event => setLat(event.target.value)} /></label>
        <label>Longitud<input type="number" inputMode="decimal" min="-180" max="180" step="any" value={lng} onChange={event => setLng(event.target.value)} /></label>
      </div>}
      <div className="form-row form-options">
        <label>Visibilidad<select aria-label="Visibilidad" value={visibility} onChange={event => setVisibility(event.target.value as Visibility)}><option value="private">Privado · solo en el álbum local</option><option value="public">Público · también en inicio y universos</option></select></label>
        <label className="checkbox-label"><input type="checkbox" checked={favorite} onChange={event => setFavorite(event.target.checked)} /> Añadir a favoritos</label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button className="button outline-button" type="button" onClick={onClose} disabled={importing}>Cancelar</button><button className="button" type="submit" disabled={importing}>Vista previa</button></div>
    </form>}
  </Dialog>
}
