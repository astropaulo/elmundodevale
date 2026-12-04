import { ChevronDown, Menu, Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { categories } from '../data/demo'
import type { Route } from '../hooks/useRoute'
import { Birds, PocketHeart } from './Artwork'

export function Header({ route, onNew }: { route: Route; onNew: () => void }) {
  const [open, setOpen] = useState(false)
  const [worlds, setWorlds] = useState(false)
  const header = useRef<HTMLElement>(null)
  const worldsButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    setOpen(false)
    setWorlds(false)
  }, [route])
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) {
        setOpen(false)
        setWorlds(false)
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (worlds) {
        setWorlds(false)
        worldsButton.current?.focus()
      } else {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [worlds])
  const inWorld = route.page === 'universo' || route.page === 'universos'
  return <header className="site-header" ref={header} id="inicio">
    <div className="nav-inner">
      <a className="wordmark" href="#inicio" onClick={() => setOpen(false)}><Birds /> <span>El mundo de Vale</span></a>
      <button type="button" className="icon-button mobile-nav-toggle" onClick={() => setOpen(!open)} aria-controls="site-navigation" aria-expanded={open} aria-label={open ? 'Cerrar menú' : 'Abrir menú'}>
        {open ? <X /> : <Menu />}
      </button>
      <nav id="site-navigation" className={open ? 'site-nav is-open' : 'site-nav'} aria-label="Principal">
        <a href="#inicio" onClick={() => setOpen(false)} aria-current={route.page === 'inicio' ? 'page' : undefined}>Inicio</a>
        <div className="universes-menu">
          <button className={inWorld ? 'nav-item current' : 'nav-item'} type="button" ref={worldsButton} onClick={() => setWorlds(!worlds)} aria-expanded={worlds} aria-controls="universes-menu">
            Universos <ChevronDown size={14} />
          </button>
          {worlds && <div className="dropdown" id="universes-menu">
            <a href="#universos" onClick={() => { setOpen(false); setWorlds(false) }}>Todos los universos</a>
            {categories.map(category => <a key={category.id} href={`#universo/${category.id}`} onClick={() => { setOpen(false); setWorlds(false) }}>{category.title}</a>)}
          </div>}
        </div>
        <a href="#album" onClick={() => setOpen(false)} aria-current={route.page === 'album' ? 'page' : undefined}>Mi súper álbum</a>
        <a href="#mapa" onClick={() => setOpen(false)} aria-current={route.page === 'mapa' ? 'page' : undefined}>Mi mapa</a>
      </nav>
      <button className="button button-small new-memory" type="button" aria-label="Nuevo recuerdo" onClick={() => { setOpen(false); setWorlds(false); onNew() }}><Plus size={17} /> <span className="new-full">Nuevo recuerdo</span><span className="new-compact" aria-hidden="true">Nuevo</span></button>
    </div>
  </header>
}

export function Footer({ onRandom }: { onRandom: () => void }) {
  return <footer className="site-footer">
    <div className="shell-width footer-inner">
      <a className="wordmark" href="#inicio"><Birds /> <span>El mundo de Vale</span></a>
      <p>Un cuaderno que sigue creciendo.</p>
      <button className="text-button" type="button" onClick={onRandom}>Un recuerdo al azar</button>
      <PocketHeart />
    </div>
  </footer>
}
