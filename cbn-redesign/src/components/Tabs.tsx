import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export type Tab = { key: string; label: string; content: ReactNode }

/** Accessible tabs (WAI-ARIA pattern) with arrow-key navigation and a sliding indicator. */
export default function Tabs({ tabs, label }: { tabs: Tab[]; label: string }) {
  const [active, setActive] = useState(0)
  const [bar, setBar] = useState({ left: 0, width: 0 })
  const id = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[active]
      if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    refs.current[active]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    window.addEventListener('resize', measure)
    document.fonts?.ready.then(measure)
    return () => window.removeEventListener('resize', measure)
  }, [active])

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!dir) return
    const next = (active + dir + tabs.length) % tabs.length
    setActive(next)
    refs.current[next]?.focus()
  }

  return (
    <div className="tabs">
      <div role="tablist" aria-label={label} className="tabs__list" onKeyDown={onKey}>
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => { refs.current[i] = el }}
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className="tabs__tab"
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
        <span className="tabs__indicator" aria-hidden="true" style={{ transform: `translateX(${bar.left}px)`, width: bar.width }} />
      </div>
      {tabs.map((t, i) => (
        <div key={t.key} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} hidden={i !== active} className="tabs__panel">
          {t.content}
        </div>
      ))}
    </div>
  )
}
