import { ArrowUpRight } from 'lucide-react'
import './Footer.css'

const REPO_URL = 'https://github.com/Furiousbow/kodiset-app'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-copy">
          <b>Kodiset by Team Clover</b>
          <span className="text-muted">Code decides facts. Gemma can be wrong — always read the real code.</span>
        </div>

        <nav className="footer-links" aria-label="Footer links">
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="footer-link">
            GitHub repository <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </footer>
  )
}
