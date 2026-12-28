import { Navigate, useParams } from 'react-router-dom'
import POSTS from '../../data/blog'
import Article from '../../components/Article'

const FILES = import.meta.glob('../../data/blog/*.md', { query: '?raw', import: 'default' })

export default function BlogPost() {
  const { slug } = useParams()
  const post = POSTS.find(x => x.slug === slug)
  if (!post) return <Navigate to="/blog" replace />
  return (
    <Article
      key={slug}
      back={{ to: '/blog', label: 'All writing' }}
      title={post.title}
      lead={post.excerpt}
      meta={`${post.date}, ${post.read} read`}
      load={FILES[`../../data/blog/${slug}.md`]}
    />
  )
}
