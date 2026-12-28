// The page layout shared by projects and posts. Loads its text from a Markdown file.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import MdMedia from './MdMedia'

export default function Article({ back, title, lead, meta, facts = [], load, links = [] }) {
  const [text, setText] = useState(null)

  useEffect(() => {
    let current = true
    load?.().then(t => { if (current) setText(t) })
    return () => { current = false }
  }, [load])

  return (
    <article className="article">
      <Link className="link" to={back.to}>{back.label}</Link>
      <h1>{title}</h1>
      <p className="article-lead">{lead}</p>
      {facts.length > 0 && <ul className="article-facts">{facts.map(f => <li key={f}>{f}</li>)}</ul>}
      <p className="article-meta">{meta}</p>
      {text && (
        <div className="md-body">
          <ReactMarkdown remarkPlugins={[remarkMath, remarkGfm]} rehypePlugins={[rehypeKatex]} components={{ img: MdMedia }}>
            {text}
          </ReactMarkdown>
        </div>
      )}
      <div className="article-links">
        {links.map(l => <a key={l.href} className="link" href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
        <Link className="link" to={back.to}>{back.label}</Link>
      </div>
    </article>
  )
}
