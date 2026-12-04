import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  titleId: string
  className?: string
  onClose: () => void
  children: ReactNode
  locked?: boolean
}

export function Dialog({ titleId, className = '', onClose, children, locked = false }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    const previouslyFocused = document.activeElement
    if (element && !element.open) element.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element?.close()
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) previouslyFocused.focus({ preventScroll: true })
    }
  }, [])
  return <dialog ref={dialog} className={`dialog ${className}`} aria-labelledby={titleId} onCancel={event => { event.preventDefault(); if (!locked) onClose() }} onClick={event => {
    if (event.target !== event.currentTarget || locked || className === 'viewer-dialog') return
    const frame = event.currentTarget.getBoundingClientRect()
    if (event.clientX < frame.left || event.clientX > frame.right || event.clientY < frame.top || event.clientY > frame.bottom) onClose()
  }}>
    <button type="button" className="icon-button dialog-close" aria-label="Cerrar" onClick={onClose} disabled={locked}><X size={23} /></button>
    {children}
  </dialog>
}
