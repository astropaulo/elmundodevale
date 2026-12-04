import { categories } from '../data/demo'
import type { CategoryId } from '../models'
import { UniverseIcon } from './Artwork'

export function GuideRail({ category }: { category: CategoryId }) {
  return <nav className="guide-rail" aria-label="Otros universos">
    {categories.filter(item => item.id !== category).map(item => <a key={item.id} href={`#universo/${item.id}`}><UniverseIcon category={item.id} size={19} /> {item.title}</a>)}
  </nav>
}
