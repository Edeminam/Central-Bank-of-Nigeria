import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

/** Width of an element, kept current. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

function niceTicks(min: number, max: number, count = 4) {
  const span = max - min || 1
  const step0 = span / count
  const mag = 10 ** Math.floor(Math.log10(step0))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? 10 * mag
  const lo = Math.floor(min / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= max + step * 0.001; v += step) ticks.push(Number(v.toFixed(6)))
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step)
  return ticks
}

const M = { top: 16, right: 16, bottom: 30, left: 56 }

export type Point = { date: Date; value: number }

/** Single-series area chart with a snapping crosshair (pointer and arrow keys). */
export function AreaChart({ points, format, label, height = 300 }: { points: Point[]; format: (v: number) => string; label: string; height?: number }) {
  const [box, width] = useWidth<HTMLDivElement>()
  const [idx, setIdx] = useState<number | null>(null)
  const geo = useMemo(() => {
    if (!points.length || !width) return null
    const iw = width - M.left - M.right
    const ih = height - M.top - M.bottom
    const t0 = points[0].date.getTime(), t1 = points[points.length - 1].date.getTime()
    const vals = points.map((p) => p.value)
    const lo = Math.min(...vals), hi = Math.max(...vals)
    const pad = (hi - lo) * 0.12 || hi * 0.05
    const ticks = niceTicks(Math.max(0, lo - pad), hi + pad * 0.5)
    const y0 = ticks[0], y1 = ticks[ticks.length - 1]
    const x = (d: Date) => M.left + ((d.getTime() - t0) / (t1 - t0 || 1)) * iw
    const y = (v: number) => M.top + ih - ((v - y0) / (y1 - y0 || 1)) * ih
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.value).toFixed(1)}`).join('')
    const area = `${line}L${x(points[points.length - 1].date).toFixed(1)},${M.top + ih}L${M.left},${M.top + ih}Z`
    // ~5 date labels
    const span = t1 - t0
    const fmt: Intl.DateTimeFormatOptions = span > 2.5 * 365 * 864e5 ? { year: 'numeric' } : span > 120 * 864e5 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }
    const xt = Array.from({ length: 5 }, (_, i) => new Date(t0 + (span * i) / 4))
    return { iw, ih, x, y, line, area, ticks, xt, fmt }
  }, [points, width, height])

  const pick = (clientX: number, rect: DOMRect) => {
    if (!geo) return
    const px = clientX - rect.left
    let best = 0, bd = Infinity
    // points are sorted by date: binary search the nearest
    let lo = 0, hi = points.length - 1
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1
      if (geo.x(points[mid].date) < px) lo = mid
      else hi = mid
    }
    for (const i of [lo, hi]) {
      const d = Math.abs(geo.x(points[i].date) - px)
      if (d < bd) { bd = d; best = i }
    }
    setIdx(best)
  }
  const onMove = (e: PointerEvent<SVGRectElement>) => pick(e.clientX, (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect())
  const onKey = (e: KeyboardEvent) => {
    if (!points.length) return
    const step = e.shiftKey ? 10 : 1
    if (e.key === 'ArrowLeft') { e.preventDefault(); setIdx((i) => Math.max(0, (i ?? points.length - 1) - step)) }
    if (e.key === 'ArrowRight') { e.preventDefault(); setIdx((i) => Math.min(points.length - 1, (i ?? points.length - 1) + step)) }
    if (e.key === 'Home') { e.preventDefault(); setIdx(0) }
    if (e.key === 'End') { e.preventDefault(); setIdx(points.length - 1) }
  }
  const p = idx != null ? points[idx] : null

  return (
    <div className="chart" ref={box}>
      {geo && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={label}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setIdx(null)}
          className="chart__svg"
        >
          <defs>
            <linearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--viz-1)" stopOpacity=".22" />
              <stop offset="1" stopColor="var(--viz-1)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {geo.ticks.map((t) => (
            <g key={t}>
              <line className="chart__grid" x1={M.left} x2={width - M.right} y1={geo.y(t)} y2={geo.y(t)} />
              <text className="chart__tick" x={M.left - 10} y={geo.y(t)} textAnchor="end" dominantBaseline="middle">{format(t)}</text>
            </g>
          ))}
          {geo.xt.map((d, i) => (
            <text key={i} className="chart__tick" x={geo.x(d)} y={height - 8} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}>
              {d.toLocaleDateString('en-GB', geo.fmt)}
            </text>
          ))}
          <path d={geo.area} fill="url(#area-fill)" />
          <path d={geo.line} className="chart__line" />
          {p && (
            <g className="chart__cursor">
              <line x1={geo.x(p.date)} x2={geo.x(p.date)} y1={M.top} y2={M.top + geo.ih} />
              <circle cx={geo.x(p.date)} cy={geo.y(p.value)} r={5} />
            </g>
          )}
          <rect x={M.left} y={M.top} width={geo.iw} height={geo.ih} fill="transparent" onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setIdx(null)} />
        </svg>
      )}
      {geo && p && (
        <div className="chart__tip" style={{ left: Math.min(Math.max(geo.x(p.date), 90), width - 90), top: Math.max(geo.y(p.value) - 14, 0) }} aria-live="polite">
          <strong>{format(p.value)}</strong>
          <span>{p.date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        </div>
      )}
    </div>
  )
}

export type StackSeries = { key: string; label: string; color: string }
export type StackRow = { date: Date; values: Record<string, number> }

/** Stacked monthly bars; each bar is its own hover/focus target. */
export function StackedBars({ rows, series, format, label, height = 300 }: { rows: StackRow[]; series: StackSeries[]; format: (v: number) => string; label: string; height?: number }) {
  const [box, width] = useWidth<HTMLDivElement>()
  const [idx, setIdx] = useState<number | null>(null)
  const geo = useMemo(() => {
    if (!rows.length || !width) return null
    const iw = width - M.left - M.right
    const ih = height - M.top - M.bottom
    const totals = rows.map((r) => series.reduce((s, k) => s + (r.values[k.key] || 0), 0))
    const ticks = niceTicks(0, Math.max(...totals))
    const top = ticks[ticks.length - 1]
    const y = (v: number) => M.top + ih - (v / top) * ih
    const slot = iw / rows.length
    const bw = Math.max(2, Math.min(28, slot * 0.66))
    const x = (i: number) => M.left + slot * i + (slot - bw) / 2
    const every = Math.ceil(rows.length / 6)
    return { iw, ih, y, x, bw, slot, ticks, totals, every }
  }, [rows, series, width, height])
  const r = idx != null ? rows[idx] : null

  return (
    <div className="chart" ref={box}>
      {geo && (
        <svg width={width} height={height} role="img" aria-label={label} className="chart__svg" onPointerLeave={() => setIdx(null)}>
          {geo.ticks.map((t) => (
            <g key={t}>
              <line className="chart__grid" x1={M.left} x2={width - M.right} y1={geo.y(t)} y2={geo.y(t)} />
              <text className="chart__tick" x={M.left - 10} y={geo.y(t)} textAnchor="end" dominantBaseline="middle">{format(t)}</text>
            </g>
          ))}
          {rows.map((row, i) => {
            let acc = 0
            const segs = series.map((s) => {
              const v = row.values[s.key] || 0
              const y1 = geo.y(acc), y2 = geo.y(acc + v)
              acc += v
              return { s, y: y2, h: Math.max(0, y1 - y2 - 2) } // 2px surface gap between segments
            })
            const on = idx === i
            return (
              <g
                key={i}
                className={'chart__bar' + (on ? ' is-on' : '') + (idx != null && !on ? ' is-dim' : '')}
                tabIndex={0}
                role="img"
                aria-label={`${row.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}: ${series.map((s) => `${s.label} ${format(row.values[s.key] || 0)}`).join(', ')}`}
                onPointerEnter={() => setIdx(i)}
                onFocus={() => setIdx(i)}
                onBlur={() => setIdx(null)}
              >
                <rect x={M.left + geo.slot * i} y={M.top} width={geo.slot} height={geo.ih} fill="transparent" />
                {segs.map(({ s, y, h }, k) => (
                  <rect key={s.key} x={geo.x(i)} y={y} width={geo.bw} height={h} rx={k === segs.length - 1 ? Math.min(4, geo.bw / 2) : 0} fill={s.color} />
                ))}
                {i % geo.every === 0 && (
                  <text className="chart__tick" x={geo.x(i) + geo.bw / 2} y={height - 8} textAnchor="middle">
                    {row.date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      )}
      {geo && r && idx != null && (
        <div className="chart__tip chart__tip--list" style={{ left: Math.min(Math.max(geo.x(idx) + geo.bw / 2, 110), width - 110), top: Math.max(geo.y(geo.totals[idx]) - 14, 0) }}>
          <span className="chart__tip-date">{r.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
          {[...series].reverse().map((s) => (
            <span key={s.key} className="chart__tip-row">
              <i style={{ background: s.color }} />
              <strong>{format(r.values[s.key] || 0)}</strong> {s.label}
            </span>
          ))}
          {series.length > 1 && <span className="chart__tip-row chart__tip-total"><strong>{format(geo.totals[idx])}</strong> Total</span>}
        </div>
      )}
    </div>
  )
}
