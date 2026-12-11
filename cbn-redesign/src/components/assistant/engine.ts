/**
 * The CBN site assistant: a small retrieval engine that runs entirely in the browser.
 * Every answer is taken word for word from CBN sources already on this site
 * (official FAQs, key indicators, the Board page, contact details and imported pages).
 * Nothing is generated and nothing typed here leaves the browser.
 */
import { loadPageDoc, loadSnapshot, registry, type PageDoc } from '../../content'
import { contact, cbnUrl } from '../../data/content'
import type { Indicator } from '../../data/useCbnData'

export type ReplyLink = { label: string; to: string; external?: boolean }
export type Fact = { label: string; value: string; note?: string; href?: string }
export type Reply = {
  text?: string
  quote?: { text: string; source: string; sourceTo?: string; title?: string }
  facts?: Fact[]
  links?: ReplyLink[]
  suggestions?: string[]
}

type Branch = { branch: string; address: string; state: string; telephone: string; postalAddress: string }
type Faq = { id: number; question: string; category: string; answer: string }
type IndexedFaq = Faq & { q: Set<string>; a: Set<string>; c: Set<string> }

const STOP = new Set(
  ('a an and are as at be been by can cbn central bank banks nigeria nigerian nigerias do does for from get give how i ' +
    'in into is it its know let me my of on or please tell the their there this to was what whats when where which who ' +
    'why will with would you your about any explain mean meaning define definition want need some much many should could').split(' '),
)

/** Word variants that should find each other. */
const SYNONYMS: Record<string, string[]> = {
  complain: ['consumer', 'protection'],
  fake: ['counterfeit'],
  counterfeit: ['fake'],
  forex: ['foreign', 'exchange'],
  fx: ['foreign', 'exchange'],
  dollar: ['exchange', 'foreign'],
  cbdc: ['enaira'],
  money: ['currency'],
  note: ['banknote', 'currency'],
  banknote: ['note', 'currency'],
  sme: ['smeeis'],
  recapitalisation: ['recapitalization'],
  recapitalization: ['recapitalisation'],
}

const LEMMA: Record<string, string> = { complaint: 'complain', complaints: 'complain', complained: 'complain', branches: 'branch', notes: 'note' }

export function stem(w: string) {
  if (LEMMA[w]) return LEMMA[w]
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3)
  if (w.length > 4 && w.endsWith('ed')) return w.slice(0, -2)
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/e-naira/g, 'enaira')
    .replace(/[^a-z0-9₦%' ]+/g, ' ')
    .replace(/'s\b/g, '')
    .replace(/'/g, '')

const terms = (s: string) => norm(s).split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem)
const termSet = (s: string) => new Set(terms(s))

function queryTerms(q: string) {
  const base = [...new Set(terms(q))]
  const extra = base.flatMap((t) => SYNONYMS[t] ?? []).map(stem)
  return { base, all: [...new Set([...base, ...extra])] }
}

/* ---------------- FAQs ---------------- */

let faqIndex: { rows: IndexedFaq[]; idf: Map<string, number> } | null = null

async function getFaqs() {
  if (faqIndex) return faqIndex
  const rows = ((await loadSnapshot<Faq>('api-getfaqs')) ?? []).map((r) => ({
    ...r,
    category: r.category.trim(),
    q: termSet(r.question),
    a: termSet(r.answer),
    c: termSet(r.category),
  }))
  const df = new Map<string, number>()
  rows.forEach((r) => new Set([...r.q, ...r.a, ...r.c]).forEach((t) => df.set(t, (df.get(t) ?? 0) + 1)))
  const idf = new Map([...df].map(([t, n]) => [t, Math.log(1 + rows.length / n)]))
  faqIndex = { rows, idf }
  return faqIndex
}

function rankFaqs(index: NonNullable<typeof faqIndex>, base: string[], all: string[]) {
  const maxIdf = Math.log(1 + index.rows.length)
  const weight = (t: string) => index.idf.get(t) ?? maxIdf
  const ceiling = base.reduce((s, t) => s + weight(t) * 3, 0) || 1
  return index.rows
    .map((r) => {
      let score = 0
      let covered = 0
      for (const t of base) {
        const hit = r.q.has(t) ? 3 : r.c.has(t) ? 1.6 : r.a.has(t) ? 1 : 0
        if (hit) covered++
        score += weight(t) * hit
      }
      // synonyms only add a little, so they never outrank a literal match
      for (const t of all) if (!base.includes(t) && (r.q.has(t) || r.c.has(t))) score += weight(t) * 0.8
      return { r, fit: score / ceiling, coverage: base.length ? covered / base.length : 0 }
    })
    .filter((x) => x.fit > 0)
    .sort((x, y) => y.fit - x.fit)
}

/* ---------------- Pages ---------------- */

const pageIndex = registry.map((e) => ({ e, t: termSet(e.title), s: termSet(e.subtitle), id: termSet(e.id.replace(/-/g, ' ')) }))

function rankPages(base: string[], all: string[]) {
  return pageIndex
    .map(({ e, t, s, id }) => {
      let score = 0
      let covered = 0
      for (const w of all) {
        const lit = base.includes(w)
        const hit = t.has(w) ? 3 : id.has(w) ? 2 : s.has(w) ? 1.2 : 0
        if (hit && lit) covered++
        score += hit * (lit ? 1 : 0.6)
      }
      return { e, fit: score / (Math.max(base.length, 1) * 3), coverage: base.length ? covered / base.length : 0 }
    })
    .filter((x) => x.fit > 0)
    .sort((x, y) => y.fit - x.fit)
}

const docText = new Map<string, string[]>()

/** Sentences of an imported page, exactly as published. */
async function sentencesOf(id: string) {
  if (docText.has(id)) return docText.get(id)!
  const doc: PageDoc | null = await loadPageDoc(id)
  const html = doc?.html ?? ''
  const el = new DOMParser().parseFromString(html, 'text/html').body
  el.querySelectorAll('table, script, style, nav').forEach((n) => n.remove())
  const blocks = [...el.querySelectorAll('p, li')].map((n) => n.textContent?.replace(/\s+/g, ' ').trim() ?? '')
  const out = blocks
    .filter((b) => b.length > 40)
    .flatMap((b) => b.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) ?? [b])
    .map((s) => s.trim())
    .filter((s) => s.length > 30 && s.length < 600)
  docText.set(id, out)
  return out
}

async function bestSentence(id: string, base: string[], all: string[]) {
  const sentences = await sentencesOf(id)
  let best: { s: string; score: number; i: number } | null = null
  sentences.forEach((s, i) => {
    const set = termSet(s)
    const score = base.filter((t) => set.has(t)).length * 2 + all.filter((t) => !base.includes(t) && set.has(t)).length
    if (score > 0 && (!best || score > best.score)) best = { s, score, i }
  })
  // nothing matched inside: the page's own opening sentence describes it
  return (best as { s: string } | null)?.s ?? sentences[0] ?? null
}

/* ---------------- Intents ---------------- */

const INDICATOR_RULES: { key: string; re: RegExp }[] = [
  { key: 'mpr', re: /\b(mpr|monetary policy rate|policy rate|benchmark rate|interest rate)\b/ },
  { key: 'inflation', re: /\binflation\b/ },
  { key: 'fx', re: /\b(exchange rate|dollar rate|naira to (the )?dollar|dollar to naira|usd|nfem|fx rate|naira rate)\b/ },
  { key: 'ntb', re: /\b(treasury bills?|ntb|t ?bills?)\b/ },
  { key: 'nofr', re: /\b(nofr|overnight)\b/ },
]

function indicatorFacts(text: string, indicators: Indicator[]): Fact[] | null {
  const all = /\b(key indicators|indicators|key rates|rates today|todays rates|all rates|economic indicators)\b/.test(text)
  const keys = all ? indicators.map((i) => i.key) : INDICATOR_RULES.filter((r) => r.re.test(text)).map((r) => r.key)
  if (!keys.length) return null
  return indicators
    .filter((i) => keys.includes(i.key))
    .map((i) => ({ label: i.label, value: `${i.value}${i.unit === '%' ? '%' : ' ' + i.unit}`, note: i.note, href: cbnUrl(i.path) }))
}

const wantsComplaint = (t: string) => /\b(complain|complaint|complaints|petition|redress|injustice|unfair\w*|dispute|report (a|my|the) bank)\b/.test(t)
const wantsBranch = (t: string) => /\b(branch|branches|office in|offices in|cbn office|cbn in)\b/.test(t)

async function branchReply(text: string): Promise<Reply | null> {
  const rows = (await loadSnapshot<Branch>('api-getbranches')) ?? []
  const hits = rows.filter((b) => {
    const names = [b.branch, b.state].map((s) => norm(s).trim()).filter(Boolean)
    return names.some((n) => new RegExp(`\\b${n}\\b`).test(text))
  })
  if (!hits.length && !wantsBranch(text)) return null
  if (!hits.length) {
    return {
      text: `The CBN has ${rows.length} branches across Nigeria. Tell me the city or state, for example “Kano branch”, or see the full list.`,
      links: [{ label: 'All branches', to: '/about/branches' }],
      suggestions: ['Where is the Lagos branch?', 'Where is the Kano branch?'],
    }
  }
  return {
    text: hits.length > 1 ? 'These CBN branches match:' : `The CBN ${hits[0].branch} branch:`,
    facts: hits.slice(0, 4).flatMap((b) => [
      { label: `${b.branch} branch, ${b.state.charAt(0) + b.state.slice(1).toLowerCase()} State`, value: b.address, note: b.postalAddress },
      ...(b.telephone ? [{ label: 'Telephone', value: b.telephone, href: `tel:${b.telephone.replace(/\s/g, '')}` }] : []),
    ]),
    links: [{ label: 'All branches', to: '/about/branches' }],
  }
}

const isGreeting = (t: string) => /^(hi|hello|hey|hiya|good (morning|afternoon|evening)|greetings)\b/.test(t) && t.split(' ').length <= 4
const isThanks = (t: string) => /\b(thanks|thank you|thank u|cheers)\b/.test(t)
const wantsContact = (t: string) => /\b(contact|phone|telephone|call|email|e mail|address|located|location|head office|headquarters|reach you|reach the)\b/.test(t)
const wantsLeadership = (t: string) => /\b(governor|governors|deputy governor|board of directors|board members|who (runs|heads|leads))\b/.test(t)

const INDICATOR_QUESTIONS = [
  { label: 'Monetary Policy Rate', q: 'What is the Monetary Policy Rate?' },
  { label: 'Inflation (headline)', q: 'What is the inflation rate?' },
  { label: 'Exchange rate', q: 'Today’s exchange rate' },
  { label: '91-day NTB', q: 'What is the treasury bill rate?' },
]

export const STARTERS = [
  'What is the Monetary Policy Rate?',
  'Today’s exchange rate',
  'What is the eNaira?',
  'How do I report a complaint about my bank?',
  'Who is the Governor of the CBN?',
  'How do I contact the CBN?',
]

export const WELCOME: Reply = {
  text: 'Hello. I can help you find official information from the Central Bank of Nigeria: key rates, frequently asked questions, policies and where to find things on this website. What would you like to know?',
  suggestions: STARTERS.slice(0, 4),
}

const FALLBACK: Reply = {
  text: 'I couldn’t find an answer to that in the CBN information on this website. Try different words, browse the frequently asked questions, or contact the Bank directly.',
  links: [
    { label: 'Frequently asked questions', to: '/about/faqs' },
    { label: 'Contact the CBN', to: '/contact' },
  ],
}

export async function answer(question: string, indicators: Indicator[]): Promise<Reply> {
  const text = norm(question).replace(/\s+/g, ' ').trim()
  if (!text) return WELCOME
  if (isThanks(text)) return { text: 'You’re welcome. Is there anything else I can help you with?', suggestions: STARTERS.slice(2, 5) }
  if (isGreeting(text)) return WELCOME

  const { base, all } = queryTerms(question)
  const facts = indicatorFacts(text, indicators)
  const faqs = await getFaqs()
  const faqHits = rankFaqs(faqs, base, all)
  const related = (skip?: number) =>
    faqHits
      .filter((h) => h.r.id !== skip && h.fit >= 0.3 && h.coverage >= 0.5)
      .slice(0, 2)
      .map((h) => h.r.question)

  if (facts) {
    const more = INDICATOR_QUESTIONS.filter((x) => !facts.some((f) => f.label === x.label)).map((x) => x.q)
    return {
      text: facts.length > 1 ? 'Here are the latest key indicators published by the CBN.' : 'Here is the latest figure published by the CBN.',
      facts,
      links: [{ label: 'Data & Statistics', to: '/statistics' }],
      suggestions: facts.length > 1 ? [] : more.slice(0, 2),
    }
  }

  if (wantsComplaint(text)) {
    const faq = faqs.rows.find((r) => /write to the department and complain/i.test(r.question))
    if (faq) {
      return {
        quote: { title: faq.question, text: faq.answer, source: `CBN FAQs · ${faq.category}`, sourceTo: '/about/faqs' },
        links: [
          { label: 'Consumer Protection', to: '/financial-stability/consumer-protection' },
          { label: 'Contact the CBN', to: '/contact' },
        ],
      }
    }
  }

  const branch = /\b(branch|branches|office|offices|address|located|location|where)\b/.test(text) ? await branchReply(text) : null
  if (branch) return branch

  if (wantsLeadership(text)) {
    const board = await loadPageDoc('the-board')
    const people = board?.groups?.find((g) => /governors/i.test(g.title))?.people ?? []
    const deputy = /deputy/.test(text)
    const list = people.filter((p) => (deputy ? /deputy/i.test(p.title) : true))
    if (list.length) {
      return {
        text: deputy ? 'The Deputy Governors of the CBN are:' : 'The Committee of Governors of the CBN:',
        facts: list.map((p) => ({ label: p.title, value: p.name })),
        links: [
          { label: 'The Board', to: '/about/the-board' },
          { label: 'Organogram', to: '/about/organogram' },
        ],
      }
    }
  }

  if (wantsContact(text) && !/\b(complain|complaint|petition|fraud|scam)\b/.test(text)) {
    return {
      text: 'You can reach the Central Bank of Nigeria here:',
      facts: [
        { label: 'Address', value: contact.address.join(', ') },
        { label: 'Phone', value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, '')}` },
        { label: 'Email', value: contact.email, href: `mailto:${contact.email}` },
      ],
      links: [
        { label: 'Contact page', to: '/contact' },
        { label: 'Branches', to: '/about/branches' },
      ],
    }
  }

  const top = faqHits[0]
  const pages = rankPages(base, all).filter((p) => p.coverage >= 0.5)
  const pageLinks = pages.slice(0, 3).map((p) => ({ label: p.e.title, to: p.e.route }))
  const strongPage = pages[0] && pages[0].fit >= 0.6 && pages[0].coverage >= 0.99

  // A page whose title names the topic beats a loosely matching FAQ.
  if (top && top.fit >= 0.45 && top.coverage >= 0.6 && !(strongPage && top.fit < 0.75)) {
    return {
      quote: { title: top.r.question, text: top.r.answer, source: `CBN FAQs · ${top.r.category}`, sourceTo: '/about/faqs' },
      links: pageLinks.slice(0, 2),
      suggestions: related(top.r.id),
    }
  }

  if (pages[0] && pages[0].fit >= 0.3) {
    const page = pages[0].e
    const sentence = await bestSentence(page.id, base, all)
    return {
      quote: sentence ? { text: sentence, source: page.title, sourceTo: page.route } : undefined,
      text: sentence ? undefined : `This page should help: ${page.title}.`,
      links: pageLinks,
      suggestions: related(),
    }
  }

  const near = faqHits.filter((h) => h.coverage >= 0.5).slice(0, 3).map((h) => h.r.question)
  if (near.length) {
    return { text: 'I couldn’t find an exact answer, but these questions from the CBN FAQs may help:', suggestions: near, links: FALLBACK.links }
  }
  return { ...FALLBACK, suggestions: STARTERS.slice(0, 3) }
}
