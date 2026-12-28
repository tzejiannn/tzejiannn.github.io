// The site has no backend, so the form opens the visitor's own email app.
import { useState } from 'react'

const LINKS = [
  ['Email', 'tzejiannn@gmail.com', 'mailto:tzejiannn@gmail.com'],
  ['LinkedIn', 'in/tzejian', 'https://www.linkedin.com/in/tzejian/'],
  ['GitHub', 'tzejiannn', 'https://github.com/tzejiannn'],
  ['Kaggle', 'joelangtzejian', 'https://www.kaggle.com/joelangtzejian'],
]

export default function Contact() {
  const [opened, setOpened] = useState(false)

  function send(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const subject = encodeURIComponent(`Website message from ${f.get('name')}`)
    const body = encodeURIComponent(`${f.get('message')}\n\n${f.get('name')}`)
    window.location.href = `mailto:tzejiannn@gmail.com?subject=${subject}&body=${body}`
    setOpened(true)
  }

  return (
    <div className="wrap page">
      <h1 className="big">Contact</h1>
      <div className="contact">
        <div>
          <p>
            I'm looking for a full-time role from 2027 in data engineering, ML engineering or applied
            data science. I'm based in Singapore.
          </p>
          <ul className="contact-links">
            {LINKS.map(([name, text, href]) => (
              <li key={name}>
                <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
                  <b>{name}</b><span>{text}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <form onSubmit={send}>
          <label>Your name<input name="name" autoComplete="name" required /></label>
          <label>Message<textarea name="message" required /></label>
          <button className="button">Write the email</button>
          <p role="status">{opened && 'Your email app should have opened. If not, use the address on this page.'}</p>
        </form>
      </div>
    </div>
  )
}
