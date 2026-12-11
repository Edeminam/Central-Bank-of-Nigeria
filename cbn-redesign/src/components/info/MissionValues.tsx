import { useState } from 'react'
import { Artifact } from '../Artifacts'

/**
 * Mission, Vision & Core Values.
 * Every sentence below is the CBN's own wording, unchanged (source: cbn.gov.ng/AboutCBN/Mission.html).
 */
const VALUES = ['Integrity', 'Meritocracy', 'Professionalism', 'Accountability', 'Courage', 'Tenacity']

export default function MissionValues() {
  const [hot, setHot] = useState<number | null>(null)

  return (
    <div className="mvv">
      {/* 01 Mission */}
      <section className="mvv-block mvv-block--mission" aria-labelledby="mission">
        <header className="mvv-head">
          <span className="mvv-num" aria-hidden="true">01</span>
          <h2 id="mission" className="mvv-title">Mission</h2>
        </header>
        <blockquote className="mvv-statement">
          <p>
            “To <span className="mvv-ensure">ENSURE</span> monetary, price and financial system stability as a catalyst for inclusive growth and sustainable economic development”.
          </p>
        </blockquote>
        <p className="mvv-support">Our mission is anchored in the Bank’s mandate and depicts a sense of direction for the Central Bank of Nigeria.</p>
      </section>

      {/* 02 Vision */}
      <section className="mvv-block mvv-block--vision" aria-labelledby="vision">
        <Artifact kind="rosette" className="mvv-rosette" aria-hidden="true" />
        <header className="mvv-head">
          <span className="mvv-num" aria-hidden="true">02</span>
          <h2 id="vision" className="mvv-title">Vision</h2>
        </header>
        <blockquote className="mvv-statement">
          <p>“To be a trusted and respected Central Bank promoting confidence in the economy”.</p>
        </blockquote>
        <p className="mvv-support">
          Our vision is an articulation of a desirable positioning. The Bank shall embody the principles of strong governance and effective monetary policy based on transparency, accountability, and integrity.
        </p>
      </section>

      {/* 03 Core Values */}
      <section className="mvv-block mvv-block--values" aria-labelledby="core-values">
        <header className="mvv-head">
          <span className="mvv-num" aria-hidden="true">03</span>
          <h2 id="core-values" className="mvv-title">Core Values</h2>
        </header>

        <ol className="impact" aria-hidden="true">
          {VALUES.map((v, i) => (
            <li
              key={v}
              className={'impact__item' + (hot === i ? ' is-hot' : '')}
              style={{ ['--i' as string]: i }}
              onPointerEnter={() => setHot(i)}
              onPointerLeave={() => setHot(null)}
            >
              <span className="impact__letter">{v[0]}</span>
              <span className="impact__word">{v}</span>
            </li>
          ))}
        </ol>

        <blockquote className="mvv-values-quote">
          <p>
            <strong>“Integrity, Meritocracy, Professionalism, Accountability, Courage, Tenacity”</strong> resulting in the acronym:{' '}
            <strong className="acronym" aria-label="I.M.P.A.C.T.">
              {VALUES.map((v, i) => (
                <span key={v} className={hot === i ? 'is-hot' : ''} aria-hidden="true">
                  {v[0]}.
                </span>
              ))}
            </strong>
          </p>
        </blockquote>
      </section>
    </div>
  )
}
