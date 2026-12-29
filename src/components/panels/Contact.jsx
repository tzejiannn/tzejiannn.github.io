import { useState } from 'react'

const EMAIL = 'tzejiannn@gmail.com'

const LINKS = [
  ['LinkedIn', 'in/tzejian', 'https://www.linkedin.com/in/tzejian/'],
  ['GitHub', 'tzejiannn', 'https://github.com/tzejiannn'],
  ['Kaggle', 'joelangtzejian', 'https://www.kaggle.com/joelangtzejian'],
]

export default function Contact() {
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <div className="wrap page">
      <h1 className="big">Contact</h1>
      <div className="contact">
        <div className="contact-main">
          <p className="contact-lead">
            I'm looking for a full-time role from 2027 in data engineering, ML engineering or applied
            data science. Based in Singapore — always happy to chat.
          </p>

          <div className="contact-email">
            <span className="contact-label">Email</span>
            <a className="contact-address" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <div className="contact-actions">
              <button type="button" className="contact-btn solid" onClick={copyEmail}>
                {copied ? 'Copied!' : 'Copy email'}
              </button>
            </div>
          </div>
        </div>

        <div className="contact-elsewhere">
          <span className="contact-label">Elsewhere</span>
          <ul className="contact-links">
            {LINKS.map(([name, handle, href]) => (
              <li key={name}>
                <a href={href} target="_blank" rel="noreferrer">
                  <b>{name}</b>
                  <span className="contact-handle">{handle} ↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
