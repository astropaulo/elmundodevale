import { Heart, Shuffle, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Birds, UniverseIcon, Waves } from '../components/Artwork'
import { Polaroid } from '../components/MemoryCard'
import { UniverseTiles } from '../components/UniverseTiles'
import { demoAsset } from '../media/assets'
import type { Memory } from '../models'

export function Home({ memories, onOpen, onRandom }: { memories: Memory[]; onOpen: (id: string, sequence: string[]) => void; onRandom: () => void }) {
  const latest = [...memories]
    .sort((a, b) => (b.publishedAt ?? b.date).localeCompare(a.publishedAt ?? a.date))
    .slice(0, 4)
  const [birdsSpotted, setBirdsSpotted] = useState(false)
  const landscape = demoAsset('costa-pacifico.webp')
  const mobileLandscape = demoAsset('costa-movil.webp')
  return <>
    <section className="hero" aria-labelledby="home-title">
      {landscape ? <picture className="hero-landscape" aria-hidden="true">
        {mobileLandscape && <source media="(max-width: 620px)" srcSet={mobileLandscape} />}
        <img src={landscape} alt="" fetchPriority="high" />
      </picture> : <div className="hero-landscape hero-illustration" aria-hidden="true" />}
      <div className="hero-light" />
      <button className="flying-birds" type="button" aria-label="Saludar a los dos pajaritos" aria-expanded={birdsSpotted} onClick={() => setBirdsSpotted(!birdsSpotted)}><Birds /></button>
      {birdsSpotted && <span className="birds-note" role="status">¡Mira, son dos!</span>}
      <div className="hero-content shell-width">
        <h1 id="home-title">El mundo <em>de Vale</em></h1>
        <p>Un pedacito del mundo, tal como yo lo veo.</p>
        <button className="button hero-button" type="button" onClick={() => {
          const section = document.getElementById('explorar')
          section?.focus({ preventScroll: true })
          section?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
        }}>Explorar mi mundo</button>
      </div>
      <Waves />
    </section>

    <div className="home-content shell-width">
      <div className="home-journal">
        <section className="recent-section" aria-labelledby="recent-title">
          <div className="section-bar">
            <h2 id="recent-title">Últimos recuerdos</h2>
            <a className="text-link" href="#album">Ver mi súper álbum</a>
          </div>
          <p className="section-intro">Instantes que merecen quedarse un poquito más.</p>
          {latest.length > 0 ? <div className="polaroids">
            {latest.map(memory => <Polaroid key={memory.id} memory={memory} onOpen={() => onOpen(memory.id, latest.map(item => item.id))} />)}
          </div> : <p className="empty-note">Aquí aparecerán los recuerdos públicos de este cuaderno.</p>}
        </section>
        <aside className="wonders" aria-labelledby="wonders-title">
          <div className="wonders-title"><Sparkles size={20} strokeWidth={1.5} /><h2 id="wonders-title">Pequeñas maravillas</h2></div>
          <a href="#universo/corazones"><span className="wonder-icon rose"><Heart size={19} strokeWidth={1.5} /></span><span><strong>Un corazón en el camino</strong><small>Piedritas que merecen un bolsillo.</small></span></a>
          <a href="#universo/aves"><span className="wonder-icon sky"><Birds width="28" height="19" /></span><span><strong>¡Mira, son dos!</strong><small>Una buena excusa para mirar el cielo.</small></span></a>
          <a href="#universo/curiosidad"><span className="wonder-icon sea"><UniverseIcon category="curiosidad" size={19} /></span><span><strong>Una página doblada</strong><small>Ideas que dan ganas de guardar.</small></span></a>
        </aside>
      </div>

      <section className="worlds-section" id="explorar" tabIndex={-1} aria-labelledby="worlds-title">
        <div className="worlds-heading"><span className="handwritten">Aquí caben muchos mundos</span><h2 id="worlds-title">Mis universos</h2></div>
        <UniverseTiles />
      </section>
      <section className="random-note">
        <Birds />
        <div><h2>Una página al viento</h2><p>Deja que el álbum elija qué volver a mirar.</p></div>
        <button type="button" className="button outline-button" onClick={onRandom}><Shuffle size={17} /> Un recuerdo al azar</button>
      </section>
    </div>
  </>
}
