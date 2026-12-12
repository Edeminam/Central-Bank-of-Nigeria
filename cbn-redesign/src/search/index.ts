/**
 * Site search. Everything is indexed from content that already ships with this site
 * (imported pages, their section headings, CBN FAQs, document lists, people and branches),
 * and every result opens a page on this site. Nothing is sent to an outside search engine.
 */
import { loadPageDoc, loadSnapshot, registry, type PageDoc } from '../content'
import { mainNav } from '../data/navigation'

export const QUICK_SEARCHES = ['Monetary Policy Rate', 'eNaira', 'Exchange rate', 'Circulars', 'BVN', 'Branches']

export type ResultType = 'page' | 'section' | 'faq' | 'document' | 'person' | 'branch'

export type Entry = {
  key: string
  type: ResultType
  title: string
  /** Breadcrumb or category shown above the title. */
  meta: string
  /** Internal route (with ?q= or #section where useful). */
  to: string
  /** Plain text used for matching and the excerpt. */
  body: string
  date?: string
  /* matching data */
  tw: string[]
  bn: string
  rank: number
}

export type Result = Entry & { score: number }

export const TYPE_LABEL: Record<ResultType, string> = {
  page: 'Pages',
  section: 'Page sections',
  faq: 'FAQs',
  document: 'Documents',
  person: 'People',
  branch: 'Branches',
}
const TYPE_RANK: Record<ResultType, number> = { page: 1.35, section: 1.1, person: 1.2, branch: 1.15, faq: 1.0, document: 0.92 }

const SECTION_LABEL: Record<string, string> = {
  about: 'About Us',
  economic: 'Economic Policy',
  'economic-policy': 'Economic Policy',
  operations: 'Operations',
  'financial-stability': 'Financial Stability',
  publications: 'Publications',
}

/* ---------------- text ---------------- */

const STOP = new Set('a an and are as at be by for from how i in is it of on or the to what when where which who why with'.split(' '))

export function stem(w: string) {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) return w.slice(0, -1)
  return w
}

const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘']/g, '')
    .replace(/e-naira/g, 'enaira')
    .replace(/[^a-z0-9₦]+/g, ' ')
    .trim()

const words = (s: string) => fold(s).split(' ').filter(Boolean).map(stem)

/** Query words, stemmed. Stop words are kept only if the query has nothing else. */
export function queryWords(q: string) {
  const all = fold(q).split(' ').filter(Boolean)
  const kept = all.filter((w) => !STOP.has(w))
  return (kept.length ? kept : all).map(stem)
}

const textOf = (html: string) => {
  const el = new DOMParser().parseFromString(html, 'text/html').body
  el.querySelectorAll('script, style').forEach((n) => n.remove())
  return el
}
const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()

function entry(e: Omit<Entry, 'tw' | 'bn' | 'rank'>): Entry {
  return { ...e, tw: words(e.title), bn: ' ' + words(`${e.title} ${e.meta} ${e.body}`).join(' ') + ' ', rank: TYPE_RANK[e.type] }
}

/* ---------------- building the index ---------------- */

type DocRow = { id: number; refNo: string; title: string; description: string; keywords: string; link: string; documentDate: string }
type Faq = { id: number; question: string; category: string; answer: string }
type Branch = { id: number; branch: string; address: string; state: string; telephone: string }

const STATIC_PAGES: { to: string; title: string; meta: string; body: string }[] = [
  { to: '/', title: 'Home', meta: 'Central Bank of Nigeria', body: 'Safeguarding the value of the Naira. Key indicators, monetary policy rate, inflation, exchange rate, treasury bills, latest news, press releases and circulars.' },
  { to: '/about', title: 'About the Bank', meta: 'About Us', body: 'Mandate, legal framework, CBN Act 2007, BOFIA 2020, the Governor, leadership, history and key facts about the Central Bank of Nigeria.' },
  { to: '/currency', title: 'The Naira', meta: 'Operations', body: 'The journey of the Naira, banknotes and coins, currency gallery, security features, eNaira and caring for the Naira.' },
  { to: '/monetary-policy', title: 'Monetary Policy', meta: 'Economic Policy', body: 'The Monetary Policy Committee (MPC), the Monetary Policy Rate, policy decisions, communiqués and press briefings.' },
  { to: '/statistics', title: 'Data & Statistics', meta: 'Publications', body: 'Key indicators, money market indicators, inflation rates, exchange rates, government securities, treasury bills, statistics database.' },
  { to: '/news', title: 'News & Documents', meta: 'Publications', body: 'Press releases, circulars, speeches, publications and news from the Central Bank of Nigeria.' },
  { to: '/contact', title: 'Contact', meta: 'About Us', body: 'Contact the Central Bank of Nigeria: address, telephone, email, head office in Abuja, branches and social media.' },
]

async function pageEntries(): Promise<Entry[]> {
  const docs = await Promise.all(registry.map(async (r) => [r, await loadPageDoc(r.id)] as const))
  const out: Entry[] = []
  for (const [r, doc] of docs) {
    if (!doc) continue
    const section = SECTION_LABEL[r.section] ?? SECTION_LABEL[r.route.split('/')[1]] ?? ''
    const body = textOf(doc.html)
    // Split the page at its headings: text before the first heading describes the page,
    // each heading becomes its own result that jumps straight to that part of the page.
    const heads = [...body.querySelectorAll('h2[id], h3[id]')]
    const intro: string[] = []
    const sections: { id: string; title: string; text: string[] }[] = []
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_ELEMENT)
    let current: (typeof sections)[number] | null = null
    for (let n = walker.nextNode() as Element | null; n; n = walker.nextNode() as Element | null) {
      if (heads.includes(n)) {
        current = { id: n.id, title: clean(n.textContent), text: [] }
        sections.push(current)
      } else if (/^(P|LI|TD|DD|DT|BLOCKQUOTE|FIGCAPTION|H4|H5)$/.test(n.tagName) && !n.querySelector('p, li, td')) {
        ;(current ? current.text : intro).push(clean(n.textContent))
      }
    }
    out.push(
      entry({
        key: `page:${r.id}`,
        type: 'page',
        title: r.title,
        meta: section,
        to: r.route,
        body: clean([r.subtitle, ...intro].join(' ')) || clean(sections[0]?.text.join(' ')),
      }),
    )
    for (const s of sections) {
      if (!s.title || !s.text.length) continue
      out.push(entry({ key: `sec:${r.id}#${s.id}`, type: 'section', title: s.title, meta: `${r.title}`, to: `${r.route}#${s.id}`, body: clean(s.text.join(' ')) }))
    }
    out.push(...(await extraEntries(r.route, r.title, doc)))
  }
  return out
}

async function extraEntries(route: string, pageTitle: string, doc: PageDoc): Promise<Entry[]> {
  const out: Entry[] = []
  const q = (s: string) => `${route}?q=${encodeURIComponent(s)}`
  if (doc.kind === 'library' && doc.snapshot) {
    const rows = (await loadSnapshot<DocRow>(doc.snapshot)) ?? []
    rows.forEach((d) =>
      out.push(
        entry({
          key: `doc:${doc.id}:${d.id}`,
          type: 'document',
          title: clean(d.title),
          meta: pageTitle,
          to: q(clean(d.title)),
          body: clean(`${d.refNo ?? ''} ${d.description ?? ''} ${d.keywords ?? ''}`),
          date: d.documentDate,
        }),
      ),
    )
  }
  if (doc.kind === 'people') {
    for (const g of doc.groups ?? [])
      for (const p of g.people)
        out.push(
          entry({
            key: `person:${doc.id}:${p.name}`,
            type: 'person',
            title: p.name,
            meta: `${p.title}${g.title && g.title !== p.title ? ` · ${g.title}` : ''} · ${pageTitle}`,
            to: route,
            body: clean(textOf(p.bio || '').textContent),
          }),
        )
  }
  if (doc.kind === 'branches' && doc.snapshot) {
    const rows = (await loadSnapshot<Branch>(doc.snapshot)) ?? []
    rows.forEach((b) =>
      out.push(entry({ key: `branch:${b.id}`, type: 'branch', title: `${b.branch} Branch`, meta: `${b.state} State`, to: q(b.branch), body: clean(`${b.address} ${b.telephone}`) })),
    )
  }
  if (doc.kind === 'faqs' && doc.id === 'faqs' && doc.snapshot) {
    const rows = (await loadSnapshot<Faq>(doc.snapshot)) ?? []
    rows.forEach((f) =>
      out.push(entry({ key: `faq:${f.id}`, type: 'faq', title: clean(f.question), meta: `FAQ · ${clean(f.category)}`, to: q(clean(f.question)), body: clean(f.answer) })),
    )
  }
  return out
}

function navEntries(known: Set<string>): Entry[] {
  const out: Entry[] = []
  for (const item of mainNav) {
    if (item.type !== 'menu') continue
    for (const g of [item.primary, ...item.secondary])
      for (const leaf of g.items) {
        const to = leaf.to?.split('#')[0]
        if (!to || known.has(to)) continue
        known.add(to)
        out.push(entry({ key: `nav:${to}`, type: 'page', title: leaf.label, meta: item.label, to: leaf.to!, body: g.title }))
      }
  }
  return out
}

let building: Promise<Entry[]> | null = null

/** Builds the index once (on first use) and caches it for the session. */
export function loadIndex() {
  building ??= (async () => {
    const statics = STATIC_PAGES.map((p) => entry({ key: `static:${p.to}`, type: 'page', ...p }))
    const pages = await pageEntries()
    const known = new Set([...statics, ...pages].filter((e) => e.type === 'page').map((e) => e.to))
    return [...statics, ...pages, ...navEntries(known)]
  })()
  return building
}

/* ---------------- searching ---------------- */

export function search(index: Entry[], q: string, limit = Infinity): Result[] {
  const terms = queryWords(q)
  if (!terms.length) return []
  const phrase = ' ' + terms.join(' ') + ' '
  const out: Result[] = []
  for (const e of index) {
    let score = 0
    let ok = true
    for (const [i, t] of terms.entries()) {
      // the word being typed matches as a prefix, earlier words must be whole words
      const last = i === terms.length - 1
      const inTitle = e.tw.includes(t) ? 6 : t.length > 1 && e.tw.some((w) => w.startsWith(t)) ? (last ? 4.5 : 3) : 0
      const inBody = e.bn.includes(' ' + t + ' ') ? 1.6 : t.length > 2 && e.bn.includes(' ' + t) ? 1 : 0
      if (!inTitle && !inBody) {
        ok = false
        break
      }
      score += inTitle + inBody
    }
    if (!ok) continue
    const titleStr = ' ' + e.tw.join(' ') + ' '
    if (terms.length > 1 && titleStr.includes(phrase)) score += 8
    else if (terms.length > 1 && e.bn.includes(phrase)) score += 3
    if (e.tw.join(' ') === terms.join(' ')) score += 10
    score *= e.rank
    // newer documents first among similar matches
    if (e.type === 'document' && e.date) {
      const y = Number(e.date.match(/\d{4}/)?.[0])
      if (y) score += Math.max(0, Math.min(2, (y - 2015) / 5))
    }
    out.push({ ...e, score })
  }
  out.sort((a, b) => b.score - a.score || a.title.length - b.title.length)
  // The same heading can appear twice on one CBN page: keep the best one.
  const seen = new Set<string>()
  const unique = out.filter((r) => {
    const k = `${r.type}|${r.title.toLowerCase()}|${r.meta}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
  return unique.slice(0, limit)
}

/** Splits text around the query words so they can be highlighted. */
export function highlight(text: string, q: string): { text: string; hit: boolean }[] {
  const terms = queryWords(q).filter((t) => t.length > 1)
  if (!terms.length) return [{ text, hit: false }]
  const re = new RegExp(`\\b(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})[a-z0-9]*`, 'gi')
  const parts: { text: string; hit: boolean }[] = []
  let last = 0
  for (const m of text.matchAll(re)) {
    if (m.index! > last) parts.push({ text: text.slice(last, m.index), hit: false })
    parts.push({ text: m[0], hit: true })
    last = m.index! + m[0].length
  }
  if (last < text.length) parts.push({ text: text.slice(last), hit: false })
  return parts
}

/** A short passage of the body around the first matching word. */
export function excerpt(body: string, q: string, size = 190) {
  if (!body) return ''
  const terms = queryWords(q).filter((t) => t.length > 1)
  const lower = body.toLowerCase()
  let at = -1
  for (const t of terms) {
    const m = new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').exec(lower)
    if (m && (at < 0 || m.index < at)) at = m.index
  }
  if (at < 0 || body.length <= size) return body.length > size ? body.slice(0, size).replace(/\s+\S*$/, '') + '…' : body
  let start = Math.max(0, at - 60)
  if (start > 0) start = body.indexOf(' ', start) + 1
  let end = Math.min(body.length, start + size)
  if (end < body.length) end = body.lastIndexOf(' ', end)
  return (start > 0 ? '…' : '') + body.slice(start, end) + (end < body.length ? '…' : '')
}
