import { X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { Media } from '../models'
import { MediaCover } from './MemoryCard'

interface Point {
  x: number
  y: number
}

interface DragSession {
  id: string
  pointerId: number
  button: HTMLButtonElement
  start: Point
  point: Point
  offset: Point
  size: number
  active: boolean
  frame?: number
}

interface Props {
  media: Media[]
  onMove: (id: string, targetId: string) => void
  onRemove: (id: string) => void
}

function dropTarget(list: HTMLOListElement, { x, y }: Point) {
  const bounds = list.getBoundingClientRect()
  const dialog = list.closest('dialog')?.getBoundingClientRect()
  if (x < bounds.left || x > bounds.right || y < bounds.top - 6 || y > bounds.bottom + 6
      || (dialog && (y < dialog.top || y > dialog.bottom))) return -1

  let nearest = -1
  let minDistance = Infinity
  for (const [index, item] of Array.from(list.children).entries()) {
    const rect = item.getBoundingClientRect()
    const dx = Math.max(rect.left - x, x - rect.right, 0)
    const dy = Math.max(rect.top - y, y - rect.bottom, 0)
    const distance = Math.hypot(dx, dy)
    if (distance === 0) return index
    if (distance < minDistance) {
      nearest = index
      minDistance = distance
    }
  }
  return nearest
}

export function EditorMedia({ media, onMove, onRemove }: Props) {
  const list = useRef<HTMLOListElement>(null)
  const session = useRef<DragSession | null>(null)
  const ignoreClick = useRef(false)
  const focusAfterMove = useRef<HTMLButtonElement>(null)
  const [selected, setSelected] = useState<string>()
  const [drag, setDrag] = useState<{ id: string; point: Point; size: number; target: number }>()
  const [announcement, setAnnouncement] = useState('')
  const sortable = media.length > 1

  useEffect(() => () => {
    if (session.current?.frame !== undefined) cancelAnimationFrame(session.current.frame)
  }, [])

  useLayoutEffect(() => {
    focusAfterMove.current?.focus({ preventScroll: true })
    focusAfterMove.current = null
  }, [media])

  function move(id: string, to: number) {
    const from = media.findIndex(item => item.id === id)
    const target = media[to]
    setSelected(undefined)
    if (from < 0 || !target || from === to) return
    focusAfterMove.current = list.current?.children[from]?.querySelector('.editor-media-tile') ?? null
    onMove(id, target.id)
    setAnnouncement(`Archivo en la posición ${to + 1} de ${media.length}.`)
  }

  function paintDrag() {
    const current = session.current
    const grid = list.current
    if (!current?.active || !grid) return
    current.frame = undefined
    const dialog = grid.closest('dialog')
    const bounds = dialog?.getBoundingClientRect()
    const { x, y } = current.point
    const previousScroll = dialog?.scrollTop
    if (dialog && bounds && x >= bounds.left && x <= bounds.right && y >= bounds.top && y <= bounds.bottom) {
      const scroll = Math.max(0, y - (bounds.bottom - 48)) - Math.max(0, bounds.top + 48 - y)
      if (scroll) dialog.scrollTop += scroll * .24
    }
    setDrag({
      id: current.id,
      point: { x: x - current.offset.x, y: y - current.offset.y },
      size: current.size,
      target: dropTarget(grid, current.point),
    })
    if (dialog?.scrollTop !== previousScroll) current.frame = requestAnimationFrame(paintDrag)
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0 || !event.isPrimary || session.current) return
    const button = event.currentTarget
    const point = { x: event.clientX, y: event.clientY }
    const bounds = button.getBoundingClientRect()
    ignoreClick.current = false
    button.setPointerCapture(event.pointerId)
    session.current = {
      id, button, pointerId: event.pointerId, start: point, point,
      offset: { x: point.x - bounds.left, y: point.y - bounds.top },
      size: bounds.width, active: false,
    }
  }

  function trackDrag(event: PointerEvent<HTMLOListElement>) {
    const current = session.current
    if (!current || event.pointerId !== current.pointerId) return
    current.point = { x: event.clientX, y: event.clientY }
    if (!current.active) {
      if (Math.hypot(current.point.x - current.start.x, current.point.y - current.start.y) < 7) return
      current.active = true
      setSelected(undefined)
    }
    if (current.frame === undefined) current.frame = requestAnimationFrame(paintDrag)
  }

  function finishDrag(pointerId: number, point?: Point) {
    const current = session.current
    if (!current || current.pointerId !== pointerId) return
    session.current = null
    if (current.frame !== undefined) cancelAnimationFrame(current.frame)
    if (current.button.hasPointerCapture(pointerId)) current.button.releasePointerCapture(pointerId)
    if (!current.active) return
    ignoreClick.current = true
    setDrag(undefined)
    if (point && list.current) move(current.id, dropTarget(list.current, point))
  }

  function keyTile(event: KeyboardEvent<HTMLButtonElement>, id: string, index: number) {
    if (event.key === 'Escape' && (selected || session.current?.active)) {
      event.preventDefault()
      if (session.current) finishDrag(session.current.pointerId)
      setSelected(undefined)
    }
    if (event.key === 'Enter' || event.key === ' ') ignoreClick.current = false
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(id, index + (event.key === 'ArrowLeft' ? -1 : 1))
  }

  if (!media.length) return null
  const draggedIndex = drag ? media.findIndex(item => item.id === drag.id) : -1
  const draggedItem = media[draggedIndex]

  return <div>
    {sortable && <>
      <p className="editor-media-hint" id="editor-media-hint">Arrastra las miniaturas para ordenarlas. La primera será la portada.</p>
      <p className="sr-only" id="editor-media-keys">También puedes pulsar una miniatura y luego su nuevo lugar, o usar las flechas izquierda y derecha.</p>
    </>}
    <ol ref={list} className="editor-media" role="list" aria-label="Orden de fotos y vídeos"
      onDragStart={event => event.preventDefault()}
      onPointerMove={trackDrag}
      onPointerUp={event => finishDrag(event.pointerId, { x: event.clientX, y: event.clientY })}
      onPointerCancel={event => finishDrag(event.pointerId)}
      onLostPointerCapture={event => finishDrag(event.pointerId)}>
      {media.map((item, index) => {
        const cover = <MediaCover media={item} fallback={item.name} />
        const insertion = drag?.target === index && draggedIndex !== index
          ? (index < draggedIndex ? 'before' : 'after')
          : undefined
        return <li key={item.id} data-insertion={insertion} className={drag?.id === item.id ? 'editor-media-source' : undefined}>
          {sortable ? <button type="button" className="editor-media-tile" aria-label={`${item.name}, posición ${index + 1} de ${media.length}`}
            aria-pressed={selected === item.id} aria-describedby="editor-media-hint editor-media-keys"
            onPointerDown={event => startDrag(event, item.id)}
            onKeyDown={event => keyTile(event, item.id, index)}
            onClick={() => {
              if (ignoreClick.current) { ignoreClick.current = false; return }
              if (selected && selected !== item.id) move(selected, index)
              else setSelected(selected === item.id ? undefined : item.id)
            }}>{cover}</button> : cover}
          {index === 0 && <span className="editor-media-cover-label">Portada</span>}
          <button type="button" className="icon-button remove-media" aria-label={`Quitar archivo ${index + 1}: ${item.name}`} onClick={() => {
            if (selected === item.id || media.length === 2) setSelected(undefined)
            onRemove(item.id)
          }}><X size={15} /></button>
        </li>
      })}
    </ol>
    <span className="sr-only" role="status">{announcement}</span>
    {drag && draggedItem && <div aria-hidden="true" className="editor-media-ghost"
      style={{ left: drag.point.x, top: drag.point.y, width: drag.size }}><MediaCover media={draggedItem} fallback="" /></div>}
  </div>
}
