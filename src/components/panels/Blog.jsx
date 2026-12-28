import { useNavigate } from 'react-router-dom'
import POSTS from '../../data/blog'
import IndexList from '../IndexList'

export default function Blog() {
  const navigate = useNavigate()
  return (
    <section className="wrap page">
      <h1 className="big">Writing</h1>
      <IndexList
        onOpen={navigate}
        items={POSTS.map(p => ({ to: `/blog/${p.slug}`, name: p.title, line: p.excerpt, side: `${p.date}, ${p.read}` }))}
      />
    </section>
  )
}
