import { useEffect, useState } from 'react'
import mprSnap from './GetMPR_TOP.json'
import inflSnap from './GetInflationRatesTOP.json'
import fxSnap from './GetNFEM_Rates_TOP.json'
import ntbSnap from './GetSecurities_NTB_TOP.json'
import nofrSnap from './GetNOF_Rates_TOP.json'
import pressSnap from './GetPressReleasesTOP.json'
import speechSnap from './GetSpeechesTOP.json'
import circSnap from './GetCircularsTOP.json'
import pubSnap from './GetPublicationsTOP.json'
import newsSnap from './GetNewsTOP.json'

export type CbnDocument = {
  id: number
  refNo: string
  title: string
  description: string
  link: string
  documentDate: string
  filesize: string
}

export type Indicator = {
  key: string
  label: string
  value: string
  unit: string
  note: string
  path: string
}

/**
 * Fetch one endpoint of the CBN public API. Always starts with the bundled
 * snapshot so the page renders instantly, then swaps in live data if the
 * request succeeds (requires the /api proxy configured in vite.config.ts).
 */
function useEndpoint<T>(endpoint: string, snapshot: T): T {
  const [data, setData] = useState<T>(snapshot)
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`/api/${endpoint}`, { signal: ctrl.signal, headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((json) => {
        if (Array.isArray(json) && json.length) setData(json as T)
      })
      .catch(() => {
        /* keep snapshot */
      })
    return () => ctrl.abort()
  }, [endpoint])
  return data
}

/** "December-09-2026" → "9 Dec 2026" */
const shortAuctionDate = (d: string) => {
  const t = new Date(d.replace(/-/g, ' '))
  return isNaN(t.getTime()) ? d : t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const fmt = (n: string | undefined, digits = 2) => {
  const v = Number(n)
  return Number.isFinite(v) ? v.toLocaleString('en-NG', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : 'N/A'
}

export function useIndicators(): Indicator[] {
  const mpr = useEndpoint('GetMPR_TOP', mprSnap)
  const infl = useEndpoint('GetInflationRatesTOP', inflSnap)
  const fx = useEndpoint('GetNFEM_Rates_TOP', fxSnap)
  const ntb = useEndpoint('GetSecurities_NTB_TOP', ntbSnap)
  const nofr = useEndpoint('GetNOF_Rates_TOP', nofrSnap)

  return [
    { key: 'mpr', label: 'Monetary Policy Rate', value: fmt(mpr[0]?.mpr, 2), unit: '%', note: 'Set by the MPC', path: '/rates/mnymktind.html' },
    { key: 'inflation', label: 'Inflation (headline)', value: fmt(infl[0]?.allItemsYearOn, 2), unit: '%', note: 'Year on year', path: '/rates/inflrates.html' },
    { key: 'fx', label: 'Exchange rate', value: '₦' + fmt(fx[0]?.weightedAvgRate, 2), unit: '/ $', note: 'NFEM average', path: '/rates/ExchRateByCurrency.html' },
    { key: 'ntb', label: '91-day NTB', value: fmt(ntb[0]?.rate, 2), unit: '%', note: ntb[0]?.auctionDate ? `Auction, ${shortAuctionDate(ntb[0].auctionDate)}` : 'Treasury bill rate', path: '/rates/GovtSecurities.html' },
    { key: 'nofr', label: 'Overnight rate (NOFR)', value: fmt(nofr[0]?.nofr, 2), unit: '%', note: 'Overnight financing', path: '/rates/NOF_Rates.html' },
  ]
}

export type DocFeed = { key: string; label: string; items: CbnDocument[]; more: string }

export function useDocumentFeeds(): DocFeed[] {
  const press = useEndpoint<CbnDocument[]>('GetPressReleasesTOP', pressSnap as CbnDocument[])
  const circ = useEndpoint<CbnDocument[]>('GetCircularsTOP', circSnap as CbnDocument[])
  const speech = useEndpoint<CbnDocument[]>('GetSpeechesTOP', speechSnap as CbnDocument[])
  const pub = useEndpoint<CbnDocument[]>('GetPublicationsTOP', pubSnap as CbnDocument[])
  const news = useEndpoint<CbnDocument[]>('GetNewsTOP', newsSnap as CbnDocument[])
  return [
    { key: 'press', label: 'Press releases', items: press, more: '/Documents/PressReleases.html' },
    { key: 'circulars', label: 'Circulars', items: circ, more: '/Documents/circulars.html' },
    { key: 'speeches', label: 'Speeches', items: speech, more: '/Documents/speeches.html' },
    { key: 'publications', label: 'Publications', items: pub, more: '/Documents/publications.html' },
    { key: 'news', label: 'News', items: news, more: '/NewsArchive/News.html' },
  ]
}

/** CBN dates come as dd/mm/yyyy. */
export function formatDocDate(d: string) {
  const m = d?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (!m) return d
  const date = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]))
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatSize(bytes: string) {
  const b = Number(bytes)
  if (!Number.isFinite(b) || b <= 0) return ''
  return b > 1_000_000 ? `${(b / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1000))} KB`
}
