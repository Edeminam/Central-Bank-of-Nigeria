import { cbnUrl } from '../data/content'
import { formatDocDate, formatSize, type CbnDocument } from '../data/useCbnData'
import { FileIcon } from './Icons'

export default function DocList({ items, limit }: { items: CbnDocument[]; limit?: number }) {
  const list = limit ? items.slice(0, limit) : items
  return (
    <ul className="doc-list">
      {list.map((d) => (
        <li key={d.id}>
          <a className="doc-list__item" href={cbnUrl(d.link)} target="_blank" rel="noopener noreferrer">
            <span className="doc-list__icon"><FileIcon /></span>
            <span className="doc-list__body">
              <span className="doc-list__title">{d.title}</span>
              <span className="doc-list__meta">
                <time>{formatDocDate(d.documentDate)}</time>
                {formatSize(d.filesize) && <span>PDF · {formatSize(d.filesize)}</span>}
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
