import { useState } from 'react'
import { EXPERIENCE, EDUCATION, SKILLS, LEADERSHIP } from '../../data/resume'

const entryKey = (e) => `${e.role}::${e.org}::${e.period}`
const EXP_KEYS = EXPERIENCE.map(entryKey)

function Bullet({ pt }) {
  if (typeof pt === 'string') return <li>{pt}</li>
  return (
    <li>
      <strong>{pt.label}:</strong> {pt.text}
    </li>
  )
}

function ExpandableEntries({ items, openSet, onToggle }) {
  return (
    <div className="entry-list">
      {items.map((e) => {
        const key = entryKey(e)
        const isOpen = openSet.has(key)
        const [company, location] = e.org.split(' · ')
        const meta = location ? `${e.period} · ${location}` : e.period
        return (
          <div className={`entry entry-accordion${isOpen ? ' open' : ''}`} key={key}>
            <button
              type="button"
              className="entry-trigger"
              aria-expanded={isOpen}
              onClick={() => onToggle(key)}
            >
              <span className="entry-head">
                <h3>
                  {company} <span className="entry-role">— {e.role}</span>
                </h3>
                <p className="entry-meta">{meta}</p>
                {e.summary && <p className="entry-summary">{e.summary}</p>}
              </span>
              <span className="entry-toggle" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M3.5 6L8 10.5L12.5 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            <div className="entry-body" aria-hidden={!isOpen}>
              <div className="entry-body-inner">
                <ul>
                  {e.pts.map((pt, i) => (
                    <Bullet key={i} pt={pt} />
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function StaticEntries({ items }) {
  return (
    <div>
      {items.map((e) => (
        <div className="entry" key={entryKey(e)}>
          <h3>{e.role}</h3>
          <p className="entry-meta">
            {e.org} · {e.period}
          </p>
          <ul>
            {e.pts.map((pt, i) => (
              <Bullet key={i} pt={pt} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function Resume() {
  const [openSet, setOpenSet] = useState(() => new Set())
  const allOpen = openSet.size === EXP_KEYS.length

  function toggleOne(key) {
    setOpenSet((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleAll() {
    setOpenSet(allOpen ? new Set() : new Set(EXP_KEYS))
  }

  return (
    <div className="wrap page resume">
      <h1 className="big">Resume</h1>

      <section>
        <div className="resume-sec-head">
          <h2>Experience</h2>
          <button type="button" className="link resume-expand-all" onClick={toggleAll}>
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
        <ExpandableEntries items={EXPERIENCE} openSet={openSet} onToggle={toggleOne} />
      </section>

      <section>
        <h2>Education</h2>
        <StaticEntries items={EDUCATION} />
      </section>

      <section>
        <h2>Skills</h2>
        <div>
          {SKILLS.map((g) => (
            <div className="entry" key={g.label}>
              <h3>{g.label}</h3>
              <p>{g.items.join(', ')}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Leadership</h2>
        <StaticEntries items={LEADERSHIP} />
      </section>
    </div>
  )
}
