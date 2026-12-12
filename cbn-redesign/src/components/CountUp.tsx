import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../motion'

/**
 * Animates a formatted figure such as "23.00" or "₦1,396.49" from zero,
 * keeping its prefix, thousands separators and decimal places.
 */
export default function CountUp({ value, duration = 1400, delay = 0 }: { value: string; duration?: number; delay?: number }) {
  const m = value.match(/^([^\d-]*)(-?[\d,]+(?:\.(\d+))?)(.*)$/)
  const target = m ? Number(m[2].replace(/,/g, '')) : NaN
  const decimals = m?.[3]?.length ?? 0
  const still = !Number.isFinite(target) || prefersReducedMotion()
  const [shown, setShown] = useState(() => (still ? target : 0))
  const raf = useRef(0)
  /** The figure currently on screen, kept in step by the animation itself. */
  const current = useRef(shown)

  useEffect(() => {
    if (still) return
    // Animate from wherever we are now (0 on first load, the snapshot value
    // when live data arrives) so a data refresh never restarts from zero.
    const from = Number.isFinite(current.current) ? current.current : 0
    if (from === target) return
    let start = 0
    const tick = (now: number) => {
      if (!start) start = now
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 4) // easeOutQuart
      current.current = from + (target - from) * eased
      setShown(current.current)
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    const begin = window.setTimeout(() => (raf.current = requestAnimationFrame(tick)), delay)
    // Safety net: background tabs and some browsers throttle rAF: always land on the real value.
    const settle = window.setTimeout(() => {
      current.current = target
      setShown(target)
    }, delay + duration + 150)
    return () => {
      clearTimeout(begin)
      clearTimeout(settle)
      cancelAnimationFrame(raf.current)
    }
  }, [target, duration, delay, still])

  if (!m || !Number.isFinite(target)) return <>{value}</>
  const text = (still ? target : shown).toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return (
    <>
      <span aria-hidden="true">{m[1]}{text}{m[4]}</span>
      <span className="sr-only">{value}</span>
    </>
  )
}
