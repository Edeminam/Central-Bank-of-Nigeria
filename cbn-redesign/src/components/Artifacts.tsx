/**
 * Fine-line "engraving" illustrations of historic Nigerian money, drawn as
 * original SVG artwork. They use currentColor and a single hairline stroke so
 * they can sit softly behind content at low opacity. Every path carries
 * pathLength="1" so CSS can animate the lines drawing themselves in.
 */
import type { SVGProps } from 'react'

export type ArtifactKind = 'cowries' | 'manilla' | 'penny' | 'pound-note' | 'naira-note' | 'coins' | 'enaira' | 'rosette'

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.1, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, vectorEffect: 'non-scaling-stroke' as const }

/** Spirograph curve: the basis of banknote guilloche patterns. */
function guilloche(cx: number, cy: number, R: number, r: number, d: number, scale: number, turns = 1) {
  const pts: string[] = []
  const steps = 720 * turns
  for (let i = 0; i <= steps; i++) {
    const t = (i / 720) * Math.PI * 2
    const x = (R - r) * Math.cos(t) + d * Math.cos(((R - r) / r) * t)
    const y = (R - r) * Math.sin(t) - d * Math.sin(((R - r) / r) * t)
    pts.push(`${(cx + x * scale).toFixed(1)},${(cy + y * scale).toFixed(1)}`)
  }
  return 'M' + pts.join('L')
}

/** Horizontal sine bands used across note faces. */
function wave(x0: number, x1: number, y: number, amp: number, period: number, phase = 0) {
  const pts: string[] = []
  for (let x = x0; x <= x1; x += 3) pts.push(`${x},${(y + Math.sin((x / period) * Math.PI * 2 + phase) * amp).toFixed(1)}`)
  return 'M' + pts.join('L')
}

/** Fine radiating lines between two radii: the sunburst on a holed penny. */
function rays(cx: number, cy: number, r0: number, r1: number, n: number) {
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    d += `M${(cx + Math.cos(a) * r0).toFixed(1)},${(cy + Math.sin(a) * r0).toFixed(1)}L${(cx + Math.cos(a) * r1).toFixed(1)},${(cy + Math.sin(a) * r1).toFixed(1)}`
  }
  return d
}

/** Milled (reeded) coin edge. */
function milled(cx: number, cy: number, r: number, n: number, len = 5) {
  let d = ''
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    d += `M${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}L${(cx + Math.cos(a) * (r - len)).toFixed(1)},${(cy + Math.sin(a) * (r - len)).toFixed(1)}`
  }
  return d
}

function Cowrie({ x, y, rot, s = 1 }: { x: number; y: number; rot: number; s?: number }) {
  const ticks: string[] = []
  for (let i = 0; i < 11; i++) {
    const ty = -44 + i * 8.8
    const off = Math.sin((ty / 50) * 1.4) * 3
    ticks.push(`M${(-9 + off).toFixed(1)},${ty.toFixed(1)}L${(-3 + off).toFixed(1)},${ty.toFixed(1)}M${(3 + off).toFixed(1)},${ty.toFixed(1)}L${(9 + off).toFixed(1)},${ty.toFixed(1)}`)
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="36" ry="54" {...line} />
      <ellipse cx="0" cy="0" rx="30" ry="48" {...line} strokeDasharray="0.012 0.018" />
      <path d="M0,-50 C-7,-22 7,18 0,50" {...line} />
      <path d={ticks.join('')} {...line} />
      <path d="M-22,-30 C-28,-8 -28,14 -20,34 M22,-30 C28,-8 28,14 20,34" {...line} />
    </g>
  )
}

export function Artifact({ kind, ...rest }: { kind: ArtifactKind } & SVGProps<SVGSVGElement>) {
  const common = { xmlns: 'http://www.w3.org/2000/svg', 'aria-hidden': true, focusable: false, ...rest } as const

  switch (kind) {
    case 'cowries':
      return (
        <svg viewBox="0 0 260 220" {...common}>
          <Cowrie x={78} y={110} rot={-24} />
          <Cowrie x={168} y={86} rot={18} s={0.86} />
          <Cowrie x={186} y={172} rot={72} s={0.62} />
        </svg>
      )

    case 'manilla': {
      // Horseshoe-shaped brass bracelet with flared terminals, hatched like an engraving.
      const hatch: string[] = []
      for (let a = 200; a <= 340 + 180; a += 9) {
        const r = (a * Math.PI) / 180
        if (a > 340 && a < 380) continue
        hatch.push(`M${(120 + Math.cos(r) * 62).toFixed(1)},${(118 + Math.sin(r) * 62).toFixed(1)}L${(120 + Math.cos(r) * 80).toFixed(1)},${(118 + Math.sin(r) * 80).toFixed(1)}`)
      }
      return (
        <svg viewBox="0 0 240 230" {...common}>
          <path d="M52,170 A80,80 0 1 1 188,170" {...line} />
          <path d="M66,160 A62,62 0 1 1 174,160" {...line} />
          <path d={hatch.join('')} {...line} opacity=".55" />
          <ellipse cx="52" cy="178" rx="20" ry="12" transform="rotate(-28 52 178)" {...line} />
          <ellipse cx="188" cy="178" rx="20" ry="12" transform="rotate(28 188 178)" {...line} />
          <ellipse cx="52" cy="178" rx="12" ry="6" transform="rotate(-28 52 178)" {...line} />
          <ellipse cx="188" cy="178" rx="12" ry="6" transform="rotate(28 188 178)" {...line} />
        </svg>
      )
    }

    case 'penny':
      // A holed West African penny: rims, central hole, lettering on a circle.
      return (
        <svg viewBox="0 0 220 220" {...common}>
          <defs>
            <path id="penny-top" d="M40,110 A70,70 0 0 1 180,110" />
            <path id="penny-bottom" d="M34,110 A76,76 0 0 0 186,110" />
          </defs>
          <circle cx="110" cy="110" r="100" {...line} />
          <circle cx="110" cy="110" r="92" {...line} />
          <path d={milled(110, 110, 100, 120, 6)} {...line} opacity=".5" />
          <circle cx="110" cy="110" r="22" {...line} />
          <circle cx="110" cy="110" r="30" {...line} />
          <circle cx="110" cy="110" r="52" {...line} />
          <path d={rays(110, 110, 33, 49, 36)} {...line} opacity=".55" />
          <text fontSize="12.5" letterSpacing="3" fill="currentColor" stroke="none" fontFamily="Inter, sans-serif" fontWeight="600">
            <textPath href="#penny-top" startOffset="50%" textAnchor="middle">BRITISH WEST AFRICA</textPath>
          </text>
          <text fontSize="12.5" letterSpacing="3" fill="currentColor" stroke="none" fontFamily="Inter, sans-serif" fontWeight="600">
            <textPath href="#penny-bottom" startOffset="50%" textAnchor="middle">ONE PENNY</textPath>
          </text>
        </svg>
      )

    case 'pound-note':
      return (
        <svg viewBox="0 0 340 190" {...common}>
          <rect x="4" y="4" width="332" height="182" rx="8" {...line} />
          <rect x="14" y="14" width="312" height="162" rx="4" {...line} />
          <path d={guilloche(88, 95, 7, 4, 5.5, 7.4, 4)} {...line} opacity=".7" />
          <circle cx="88" cy="95" r="58" {...line} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={wave(160, 312, 118 + i * 10, 4, 38, i * 0.9)} {...line} opacity=".55" />
          ))}
          <text x="236" y="52" textAnchor="middle" fontSize="13" letterSpacing="2.4" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="600">CENTRAL BANK OF NIGERIA</text>
          <text x="236" y="86" textAnchor="middle" fontSize="20" letterSpacing="4" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="700">ONE POUND</text>
          <text x="30" y="40" fontSize="18" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="700">£1</text>
          <text x="292" y="166" fontSize="18" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="700">£1</text>
        </svg>
      )

    case 'naira-note':
      return (
        <svg viewBox="0 0 340 190" {...common}>
          <rect x="4" y="4" width="332" height="182" rx="8" {...line} />
          <rect x="14" y="14" width="312" height="162" rx="4" {...line} strokeDasharray="0.004 0.006" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={wave(20, 320, 30 + i * 5, 6, 60, i * 0.5)} {...line} opacity=".45" />
          ))}
          <path d={guilloche(252, 112, 9, 4, 6, 5.4, 4)} {...line} opacity=".75" />
          <circle cx="252" cy="112" r="50" {...line} />
          <text x="40" y="116" fontSize="46" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="800">₦1</text>
          <text x="40" y="150" fontSize="13" letterSpacing="3" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="600">ONE NAIRA · 1973</text>
          <text x="312" y="174" textAnchor="end" fontSize="9" letterSpacing="2" fill="currentColor" fontFamily="Inter, sans-serif">CENTRAL BANK OF NIGERIA</text>
        </svg>
      )

    case 'coins':
      return (
        <svg viewBox="0 0 260 210" {...common}>
          <g>
            <circle cx="92" cy="104" r="72" {...line} />
            <circle cx="92" cy="104" r="62" {...line} />
            <path d={milled(92, 104, 72, 90, 5)} {...line} opacity=".5" />
            <path d={guilloche(92, 104, 6, 2, 3.5, 6, 2)} {...line} opacity=".35" />
            <text x="92" y="116" textAnchor="middle" fontSize="34" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="800">50k</text>
          </g>
          <g>
            <circle cx="188" cy="126" r="58" {...line} />
            <circle cx="188" cy="126" r="49" {...line} />
            <path d={milled(188, 126, 58, 72, 5)} {...line} opacity=".5" />
            <text x="188" y="138" textAnchor="middle" fontSize="32" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="800">₦1</text>
          </g>
        </svg>
      )

    case 'enaira': {
      // A coin dissolving into a circuit: the digital Naira.
      const nodes: string[] = []
      const traces: string[] = []
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.3
        const x1 = 110 + Math.cos(a) * 64, y1 = 110 + Math.sin(a) * 64
        const x2 = 110 + Math.cos(a) * (86 + (i % 3) * 10), y2 = 110 + Math.sin(a) * (86 + (i % 3) * 10)
        traces.push(`M${x1.toFixed(1)},${y1.toFixed(1)}L${x2.toFixed(1)},${y2.toFixed(1)}`)
        nodes.push(`M${(x2 + 4).toFixed(1)},${y2.toFixed(1)}A4,4 0 1 1 ${(x2 - 4).toFixed(1)},${y2.toFixed(1)}A4,4 0 1 1 ${(x2 + 4).toFixed(1)},${y2.toFixed(1)}`)
      }
      return (
        <svg viewBox="0 0 220 220" {...common}>
          <circle cx="110" cy="110" r="64" {...line} />
          <circle cx="110" cy="110" r="54" {...line} strokeDasharray="0.01 0.012" />
          <path d={traces.join('')} {...line} />
          <path d={nodes.join('')} {...line} />
          <text x="110" y="122" textAnchor="middle" fontSize="34" fill="currentColor" fontFamily="Inter, sans-serif" fontWeight="800">e₦</text>
        </svg>
      )
    }

    case 'rosette':
      return (
        <svg viewBox="0 0 300 300" {...common}>
          <path d={guilloche(150, 150, 11, 4, 7, 12, 4)} {...line} />
          <circle cx="150" cy="150" r="142" {...line} />
          <circle cx="150" cy="150" r="134" {...line} strokeDasharray="0.005 0.007" />
        </svg>
      )
  }
}
