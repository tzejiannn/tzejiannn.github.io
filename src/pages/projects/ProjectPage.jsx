import { Navigate, useParams } from 'react-router-dom'
import PROJECTS from '../../data/projects'
import Article from '../../components/Article'

const FILES = import.meta.glob('../../data/projects/*.md', { query: '?raw', import: 'default' })

export default function ProjectPage() {
  const { slug } = useParams()
  const p = PROJECTS.find(x => x.slug === slug)
  if (!p) return <Navigate to="/projects" replace />
  return (
    <Article
      key={slug}
      back={{ to: '/projects', label: 'All projects' }}
      title={p.name}
      lead={p.tagline}
      facts={p.metrics}
      meta={`${p.year}. Built with ${p.stack.join(', ')}.`}
      load={FILES[`../../data/projects/${slug}.md`]}
      links={[p.gh && { href: p.gh, label: 'GitHub' }, p.report && { href: p.report, label: 'Read the report' }].filter(Boolean)}
    />
  )
}
