import { useEffect, useState } from 'react'
import registryJson from './registry.json'

/**
 * Content imported from the CBN website by scripts/import-cbn-pages.py.
 * The registry (small) ships with the app; each page body and data snapshot is loaded on demand.
 */
export type PageKind = 'article' | 'library' | 'faqs' | 'people' | 'branches' | 'series' | 'audio' | 'sitemap'
export type RegistryEntry = { id: string; route: string; cbn: string; title: string; subtitle: string; section: string; kind: PageKind; words: number }
export type Person = { name: string; title: string; from: string; to: string | null; notes: string; image: string | null; bio: string }
export type PageDoc = {
  id: string
  title: string
  subtitle: string
  cbn: string
  kind: PageKind
  /** Sanitised at import time from an allow-list of tags (see the import script). */
  html: string
  toc: { level: number; id: string; text: string }[]
  api?: string
  snapshot?: string
  series?: 'reserves' | 'payments'
  tracks?: { title: string; src: string }[]
  transcript?: string
  groups?: { title: string; people: Person[] }[]
}

export const registry = registryJson as RegistryEntry[]
export const byRoute = new Map(registry.map((r) => [r.route, r]))
export const byCbnPath = new Map(registry.map((r) => [r.cbn, r]))

const pageModules = import.meta.glob<PageDoc>('./pages/*.json', { import: 'default' })
const dataModules = import.meta.glob<unknown[]>('./data/*.json', { import: 'default' })

/** Load one imported page outside React (used by the site assistant). */
export function loadPageDoc(id: string): Promise<PageDoc | null> {
  const load = pageModules[`./pages/${id}.json`]
  return load ? load() : Promise.resolve(null)
}

/** Load a bundled data snapshot outside React. */
export function loadSnapshot<T>(name: string): Promise<T[] | null> {
  const load = dataModules[`./data/${name}.json`]
  return load ? (load() as Promise<T[]>) : Promise.resolve(null)
}

export function usePageDoc(id: string | undefined) {
  // Each loaded page is tagged with its id, so a page for a previous id is never shown.
  const [loaded, setLoaded] = useState<{ id: string; doc: PageDoc } | null>(null)
  useEffect(() => {
    let live = true
    const load = id && pageModules[`./pages/${id}.json`]
    if (id && load) load().then((d) => live && setLoaded({ id, doc: d }))
    return () => {
      live = false
    }
  }, [id])
  return loaded && loaded.id === id ? loaded.doc : null
}

/**
 * Live data from the CBN API (through the /api proxy), with the imported snapshot as the
 * immediate and fallback value. `live` reports whether the newest data came from the API.
 */
export function useLiveList<T>(api: string | undefined, snapshot: string | undefined) {
  const key = `${api}|${snapshot}`
  // Rows are tagged with the source they came from, so a previous list is never shown.
  const [state, setState] = useState<{ key: string; rows: T[] | null; live: boolean }>({ key, rows: null, live: false })
  useEffect(() => {
    let alive = true
    const ctrl = new AbortController()
    const snap = snapshot && dataModules[`./data/${snapshot}.json`]
    if (snap) snap().then((rows) => alive && setState((s) => (s.key === key && s.live ? s : { key, rows: rows as T[], live: false })))
    if (api) {
      fetch(`/api/${api}`, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((json) => {
          if (alive && Array.isArray(json) && json.length) setState({ key, rows: json as T[], live: true })
        })
        .catch(() => {})
    }
    return () => {
      alive = false
      ctrl.abort()
    }
  }, [api, snapshot, key])
  return state.key === key ? { rows: state.rows, live: state.live } : { rows: null, live: false }
}

/** dd/mm/yyyy -> Date */
export function parseCbnDate(d: string | null | undefined) {
  const m = d?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null
}
