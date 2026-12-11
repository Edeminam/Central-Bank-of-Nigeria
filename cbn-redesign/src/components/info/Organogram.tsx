import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { usePageDoc, type Person } from '../../content'
import { BOARD, DIRECTORATES, GOVERNOR, GOVERNOR_OFFICES, type Directorate, type OrgUnit } from '../../data/organogram'
import { ArrowRight, Close, Search } from '../Icons'

/* ------------------------------------------------------------------ model */

type Node = {
  id: string
  name: string
  /** second line of the label (e.g. "(Economic Policy)") */
  sub?: string
  kind: 'board' | 'governor' | 'office' | 'deputy' | 'unit'
  parent: string | null
  holder?: Person
  children: string[]
  directorate?: string
}

const clean = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').replace(/\b(department|directorate)\b/g, '').replace(/\s+/g, ' ').trim()
const afterComma = (t: string) => (t.includes(',') ? t.slice(t.indexOf(',') + 1) : t)

function useModel() {
  const dirs = usePageDoc('departmental-directors')
  const board = usePageDoc('the-board')
  return useMemo(() => {
    const groups = new Map((dirs?.groups ?? []).map((g) => [g.title, g.people]))
    const cog = board?.groups?.[0]?.people ?? []
    const find = (group: string, holder: string) => groups.get(group)?.find((p) => clean(afterComma(p.title)) === clean(holder))
    const nodes = new Map<string, Node>()
    const add = (n: Node) => nodes.set(n.id, n)

    add({ id: BOARD.id, name: BOARD.name, kind: 'board', parent: null, children: [GOVERNOR.id] })
    const offices = [...GOVERNOR_OFFICES.left, ...GOVERNOR_OFFICES.right]
    add({
      id: GOVERNOR.id, name: GOVERNOR.name, kind: 'governor', parent: BOARD.id,
      holder: cog.find((p) => clean(p.title) === 'governor'),
      children: [...offices.map((o) => o.id), ...DIRECTORATES.map((d) => d.id)],
    })
    offices.forEach((o) => add({ id: o.id, name: o.name, kind: 'office', parent: GOVERNOR.id, children: [], holder: find("Governor's Directorate", o.holder) }))
    DIRECTORATES.forEach((d) => {
      add({
        id: d.id, name: d.title, sub: `(${d.area})`, kind: 'deputy', parent: GOVERNOR.id, directorate: d.id,
        holder: cog.find((p) => clean(afterComma(p.title)) === clean(d.holder)),
        children: d.units.map((u) => u.id),
      })
      d.units.forEach((u) => add({ id: u.id, name: u.name, kind: 'unit', parent: d.id, directorate: d.id, children: [], holder: find(d.group, u.holder) }))
    })
    const ancestors = (id: string) => {
      const out: string[] = []
      let n = nodes.get(id)
      while (n?.parent) { out.push(n.parent); n = nodes.get(n.parent) }
      return out
    }
    return { nodes, ancestors, boardMembers: board?.groups ?? [], ready: !!dirs && !!board }
  }, [dirs, board])
}

const initials = (name: string) =>
  name.replace(/\b(Mr|Mrs|Ms|Dr|Prof|Mallam)\.?\s+/gi, '').split(/[\s,]+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function Avatar({ p, size = 32 }: { p?: Person; size?: number }) {
  if (!p) return null
  return p.image ? (
    <img className="org-avatar" src={p.image} alt="" width={size} height={size} style={{ width: size, height: size }} loading="lazy" decoding="async" />
  ) : (
    <span className="org-avatar org-avatar--initials" style={{ width: size, height: size, fontSize: size * 0.36 }} aria-hidden="true">{initials(p.name)}</span>
  )
}

/* ------------------------------------------------------------------ chart */

export default function Organogram() {
  const { nodes, ancestors, boardMembers, ready } = useModel()
  const [people, setPeople] = useState(true)
  const [focus, setFocus] = useState<'all' | 'gov' | string>('all')
  const [q, setQ] = useState('')
  const [hover, setHover] = useState<string | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open) { if (!dialog.current?.open) dialog.current?.showModal() } else dialog.current?.close()
  }, [open])

  const matches = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return null
    const hit = new Set<string>()
    nodes.forEach((n) => {
      const hay = `${n.name} ${n.sub ?? ''} ${n.holder?.name ?? ''} ${n.holder?.title ?? ''}`.toLowerCase()
      if (words.every((w) => hay.includes(w))) hit.add(n.id)
    })
    return hit
  }, [q, nodes])
  const path = useMemo(() => new Set(hover ? [hover, ...ancestors(hover)] : []), [hover, ancestors])

  const state = (id: string) => {
    const n = nodes.get(id)
    const inFocus = focus === 'all' || (focus === 'gov' ? n?.kind === 'office' || n?.kind === 'governor' || n?.kind === 'board' : n?.directorate === focus || n?.kind === 'governor' || n?.kind === 'board')
    const dim = (matches && !matches.has(id)) || !inFocus
    return (dim ? ' is-dim' : '') + (matches?.has(id) ? ' is-match' : '') + (path.has(id) ? ' is-path' : '')
  }

  const renderNode = (id: string, className = '', children?: ReactNode) => {
    const n = nodes.get(id)
    if (!n) return null
    return (
      <button
        type="button"
        className={`org-node org-node--${n.kind} ${className}${state(id)}`}
        onClick={() => setOpen(id)}
        onPointerEnter={() => setHover(id)}
        onPointerLeave={() => setHover(null)}
        onFocus={() => setHover(id)}
        onBlur={() => setHover(null)}
        aria-haspopup="dialog"
      >
        <span className="org-node__label">
          <span className="org-node__name">{n.name}</span>
          {n.sub && <span className="org-node__sub">{n.sub}</span>}
        </span>
        {children}
        {people && n.holder && n.kind !== 'board' && (
          <span className="org-node__holder">
            <Avatar p={n.holder} size={n.kind === 'unit' || n.kind === 'office' ? 26 : 34} />
            <span>{n.holder.name}</span>
          </span>
        )}
      </button>
    )
  }

  const renderOffice = (u: OrgUnit, side: 'l' | 'r') => (
    <li key={u.id} className={`org-offices__item org-offices__item--${side}`}>{renderNode(u.id)}</li>
  )

  const renderColumn = (d: Directorate) => {
    const active = path.has(d.id)
    return (
      <li key={d.id} className={'org-col' + (active ? ' is-path' : '')}>
        {renderNode(d.id)}
        <ul className="org-units">
          {d.units.map((u) => (
            <li key={u.id} className={'org-units__item' + (path.has(u.id) ? ' is-path' : '')}>
              {renderNode(u.id)}
            </li>
          ))}
        </ul>
      </li>
    )
  }

  const total = GOVERNOR_OFFICES.left.length + GOVERNOR_OFFICES.right.length + DIRECTORATES.reduce((s, d) => s + d.units.length, 0)
  const sel = open ? nodes.get(open) : null
  const chain = sel ? [...ancestors(sel.id)].reverse() : []

  return (
    <div className="org">
      {/* Controls */}
      <div className="org-toolbar">
        <label className="finder__search org-search">
          <Search aria-hidden="true" />
          <span className="sr-only">Find a department or person</span>
          <input type="search" value={q} placeholder="Find a department or person" onChange={(e) => setQ(e.target.value)} />
          {q && (
            <button type="button" className="finder__clear" onClick={() => setQ('')} aria-label="Clear search"><Close /></button>
          )}
        </label>
        <label className="org-switch">
          <input type="checkbox" checked={people} onChange={(e) => setPeople(e.target.checked)} />
          <span className="org-switch__track" aria-hidden="true"><i /></span>
          Show office holders
        </label>
      </div>
      <div className="chips org-focus" role="group" aria-label="Focus on a directorate">
        {[['all', 'Whole Bank'], ['gov', "Governor's offices"], ...DIRECTORATES.map((d) => [d.id, d.area])].map(([k, l]) => (
          <button key={k} type="button" className={'chip' + (focus === k ? ' is-on' : '')} aria-pressed={focus === k} onClick={() => setFocus(k)}>
            {l}
          </button>
        ))}
      </div>
      <p className="org-summary" aria-live="polite">
        {matches ? `${matches.size} ${matches.size === 1 ? 'match' : 'matches'} for “${q}”` : `1 Board · 1 Governor · 4 Deputy Governors · ${total} departments and offices`}
        {!ready && ' · loading office holders…'}
      </p>

      {/* The chart (same hierarchy and positions as the official organogram) */}
      <div className={'org-chart' + (hover ? ' has-path' : '')}>
        <div className="org-top">
          {renderNode(BOARD.id)}
          <span className={'org-stem' + (path.has(GOVERNOR.id) || path.has(BOARD.id) ? ' is-path' : '')} aria-hidden="true" />
          {renderNode(GOVERNOR.id)}
        </div>

        <div className={'org-offices' + (hover && ['office', 'deputy', 'unit'].includes(nodes.get(hover)?.kind ?? '') ? ' is-path' : '')}>
          <ul className="org-offices__side org-offices__side--l">
            {GOVERNOR_OFFICES.left.map((u) => renderOffice(u, 'l'))}
          </ul>
          <span className="org-offices__spine" aria-hidden="true" />
          <ul className="org-offices__side org-offices__side--r">
            {GOVERNOR_OFFICES.right.map((u) => renderOffice(u, 'r'))}
          </ul>
        </div>

        <ul className={'org-cols' + (hover && ['deputy', 'unit'].includes(nodes.get(hover)?.kind ?? '') ? ' is-path' : '')}>
          {DIRECTORATES.map((d) => renderColumn(d))}
        </ul>
      </div>

      <p className="org-note">
        Structure as published by the Central Bank of Nigeria. Office holders from the Bank’s <Link to="/about/departmental-directors">Departmental Directors</Link> and <Link to="/about/the-board">The Board</Link> pages.
      </p>

      {/* Details */}
      <dialog ref={dialog} className="org-sheet" onClose={() => setOpen(null)} onClick={(e) => e.target === dialog.current && setOpen(null)} aria-labelledby="org-sheet-title">
        {sel && (
          <div className="org-sheet__inner">
            <button type="button" className="profile__close" onClick={() => setOpen(null)} aria-label="Close"><Close /></button>
            {chain.length > 0 && (
              <ol className="org-sheet__chain" aria-label="Reports to">
                {chain.map((id) => {
                  const n = nodes.get(id)!
                  return (
                    <li key={id}>
                      <button type="button" onClick={() => setOpen(id)}>{n.name}{n.sub ? ` ${n.sub}` : ''}</button>
                    </li>
                  )
                })}
              </ol>
            )}
            <p className="org-sheet__kind">
              {sel.kind === 'board' ? 'Board' : sel.kind === 'governor' ? 'Chief executive' : sel.kind === 'deputy' ? 'Directorate' : sel.kind === 'office' ? "Governor's office" : 'Department'}
            </p>
            <h2 id="org-sheet-title" className="org-sheet__title">{sel.name}{sel.sub && <span> {sel.sub}</span>}</h2>

            {sel.holder && (
              <div className="org-sheet__holder">
                <Avatar p={sel.holder} size={72} />
                <div>
                  <p className="org-sheet__holder-name">{sel.holder.name}</p>
                  <p className="org-sheet__holder-title">{sel.holder.title}</p>
                </div>
              </div>
            )}

            {sel.kind === 'board' &&
              boardMembers.map((g) => (
                <div key={g.title} className="org-sheet__group">
                  <p className="org-sheet__group-title">{g.title}</p>
                  <ul className="org-sheet__people">
                    {g.people.map((p) => (
                      <li key={p.name}>
                        <Avatar p={p} size={40} />
                        <span><strong>{p.name}</strong>{p.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

            {sel.children.length > 0 && sel.kind !== 'board' && (
              <div className="org-sheet__group">
                <p className="org-sheet__group-title">Reporting to this office · {sel.children.length}</p>
                <ul className="org-sheet__list">
                  {sel.children.map((id) => {
                    const c = nodes.get(id)!
                    return (
                      <li key={id}>
                        <button type="button" onClick={() => setOpen(id)}>
                          <span>{c.name}{c.sub ? ` ${c.sub}` : ''}{c.holder && <small>{c.holder.name}</small>}</span>
                          <ArrowRight />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            {sel.kind === 'board' && (
              <p className="org-sheet__foot"><button type="button" className="link-btn" onClick={() => setOpen(GOVERNOR.id)}>Governor <ArrowRight /></button></p>
            )}
          </div>
        )}
      </dialog>
    </div>
  )
}
