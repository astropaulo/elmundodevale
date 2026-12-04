import { categories } from '../data/demo'
import { demoAsset } from '../media/assets'
import { UniverseIcon } from './Artwork'

export function UniverseTiles() {
  return <div className="universe-tiles">
    {categories.map(category => {
      const cover = demoAsset(`${category.cover}.webp`)
      return <a href={`#universo/${category.id}`} className={`universe-tile ${category.id}`} key={category.id}>
        {cover ? <div className="tile-image"><img loading="lazy" decoding="async" src={cover} alt="" /></div>
          : <div className="tile-image tile-illustration"><UniverseIcon category={category.id} size={67} /></div>}
        <div className="tile-copy">
          {cover && <span className="tile-icon"><UniverseIcon category={category.id} /></span>}
          <h3>{category.title}</h3>
          <p>{category.short}</p>
        </div>
      </a>
    })}
  </div>
}
