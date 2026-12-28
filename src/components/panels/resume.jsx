import { EXPERIENCE, EDUCATION, SKILLS, LEADERSHIP } from '../../data/resume'

const Entries = ({ items }) => (
  <div>
    {items.map(e => (
      <div className="entry" key={e.role + e.org}>
        <h3>{e.role}</h3>
        <p className="entry-meta">{e.org}, {e.period}</p>
        <ul>{e.pts.map(pt => <li key={pt}>{pt}</li>)}</ul>
      </div>
    ))}
  </div>
)

export default function Resume() {
  return (
    <div className="wrap page resume">
      <h1 className="big">Resume</h1>
      <section><h2>Experience</h2><Entries items={EXPERIENCE} /></section>
      <section><h2>Education</h2><Entries items={EDUCATION} /></section>
      <section>
        <h2>Skills</h2>
        <div>
          {SKILLS.map(g => (
            <div className="entry" key={g.label}><h3>{g.label}</h3><p>{g.items.join(', ')}</p></div>
          ))}
        </div>
      </section>
      <section><h2>Leadership</h2><Entries items={LEADERSHIP} /></section>
    </div>
  )
}
