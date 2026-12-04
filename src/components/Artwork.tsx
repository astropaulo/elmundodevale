import type { ComponentProps } from 'react'
import { BookOpen, Heart, Mountain, Shell } from 'lucide-react'
import type { CategoryId } from '../models'
import { useState } from 'react'

export function Birds({ className, ...props }: ComponentProps<'svg'>) {
  return <svg viewBox="0 0 110 54" className={className} fill="none" aria-hidden="true" {...props}>
    <path d="M4 20c13-7 25-5 35 4C43 13 52 7 69 5M51 43c10-7 19-6 27 0 3-10 11-15 24-16" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
}

export function UniverseIcon({ category, size = 25 }: { category: CategoryId; size?: number }) {
  const icons = { olas: Shell, cerros: Mountain, curiosidad: BookOpen, corazones: Heart }
  if (category === 'aves') return <Birds width={size + 10} height={size} />
  const Icon = icons[category]
  return <Icon size={size} strokeWidth={1.45} aria-hidden="true" />
}

export function Waves({ className = '' }: { className?: string }) {
  return <svg className={`waves ${className}`} viewBox="0 0 1440 74" preserveAspectRatio="none" focusable="false" aria-hidden="true">
    <path className="wave-line" d="M-80 39C96 82 186 20 361 30S642 67 825 48s318-47 472-14 219 26 298 9" />
    <path className="wave-line second" d="M-80 47c212 41 289-16 438-10s302 43 473 17 270-40 452-17 243 28 301 14" />
    <path className="wave-paper" d="M-60 63C106 90 217 39 389 48S672 76 863 58s252-30 407-19 196 23 240 11v36H-60Z" />
  </svg>
}

export function PocketHeart() {
  const [found, setFound] = useState(false)
  return <div className="pocket-heart">
    <button type="button" className="stone-button" aria-label="Descubrir la piedrita escondida" aria-expanded={found} onClick={() => setFound(!found)}>
      <svg viewBox="0 0 45 40" fill="none" aria-hidden="true"><path d="M23 33C17 30 5 23 5 14c0-7 8-11 14-6l4 4 4-5c7-5 14-1 14 6 0 8-11 16-18 20Z" fill="#dcc8b4" stroke="#8e7665" strokeWidth="1.4"/><path d="m10 14 3-1m20 5 3-2m-15 9 2 1m-6-8 3-1m10 8 2-2" stroke="#aa8c76" strokeWidth="1.1" strokeLinecap="round"/></svg>
    </button>
    {found && <span className="heart-note" role="status">Hay días que guardan un corazón, si miras despacito.</span>}
  </div>
}
