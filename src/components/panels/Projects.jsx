import { useNavigate } from 'react-router-dom'
import PROJECTS from '../../data/projects'
import IndexList from '../IndexList'

export default function Projects() {
  const navigate = useNavigate()
  return (
    <section className="wrap page">
      <h1 className="big">Projects</h1>
      <IndexList
        onOpen={navigate}
        items={PROJECTS.map(p => ({ to: `/projects/${p.slug}`, name: p.name, line: p.tagline, side: p.year }))}
      />
    </section>
  )
}
