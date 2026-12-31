import { useEffect, useState } from 'react'
import { GitPullRequest } from 'lucide-react'
import { Button } from './components/Button'
import { Card } from './components/Card'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { StatusBadge } from './components/StatusBadge'
import {
  getBrowserStorage,
  getInitialBrowserTheme,
  nextTheme,
  saveTheme,
  type Theme,
} from './lib/theme'

const brandSwatches = [
  { name: 'Primary', hex: '#1B7A4D' },
  { name: 'Dark bg', hex: '#10231B' },
  { name: 'Mint', hex: '#4FD08F' },
  { name: 'Warning', hex: '#B7791F' },
]

function App() {
  // Lazy initializer: runs getInitialBrowserTheme once on mount, not every render.
  const [theme, setTheme] = useState<Theme>(getInitialBrowserTheme)
  const [settingsNoteOpen, setSettingsNoteOpen] = useState(false)
  const [lastClicked, setLastClicked] = useState<string | null>(null)

  // Keep <html class="dark"> in sync whenever React theme state changes.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  function handleToggleTheme() {
    const next = nextTheme(theme)
    setTheme(next)
    saveTheme(getBrowserStorage(), next)
  }

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setSettingsNoteOpen(true)}
        onGoHome={() => {
          setSettingsNoteOpen(false)
          window.scrollTo({ top: 0 })
        }}
      />

      <main className="app-main">
        {settingsNoteOpen && (
          <div className="settings-note">
            <Card eyebrow="Coming in Feature 06" title="Settings placeholder">
              <p className="text-muted">
                The header Settings button works. In Feature 06 this becomes a side panel for your
                Gemini key and optional GitHub token, kept in sessionStorage only.
              </p>
              <Button variant="outline" size="sm" onClick={() => setSettingsNoteOpen(false)}>
                Got it
              </Button>
            </Card>
          </div>
        )}

        {/* Temporary design-system preview — Feature 03 replaces this with the real Home page. */}
        <p className="eyebrow">Feature 02 preview · Design base</p>
        <h1>Contribute with a plan.</h1>
        <p className="preview-lead">
          Kodiset&apos;s colours, fonts, buttons, cards, and themes are live. Click the theme toggle
          in the header — your choice is remembered when you reload. The full Home page arrives in
          Feature 03.
        </p>

        <div className="preview-grid">
          <Card eyebrow="COMPONENT 01" title="Buttons">
            <div className="preview-row">
              <Button onClick={() => setLastClicked('Primary button')}>Primary</Button>
              <Button variant="outline" onClick={() => setLastClicked('Outline button')}>
                Outline
              </Button>
              <Button variant="ghost" onClick={() => setLastClicked('Ghost button')}>
                Ghost
              </Button>
            </div>
            <div className="preview-row">
              <Button size="sm" onClick={() => setLastClicked('Small primary button')}>
                Small button
              </Button>
              <Button variant="outline" disabled>
                Disabled state
              </Button>
            </div>
            <p className="mono text-muted" style={{ fontSize: '0.8125rem', marginTop: '1rem' }}>
              {lastClicked ? `Last clicked: ${lastClicked}` : 'Click any enabled button above'}
            </p>
          </Card>

          <Card eyebrow="COMPONENT 02" title="Typography & palette" highlight>
            <p>
              Headings use <strong>Rubik</strong>. Body text uses <strong>IBM Plex Sans</strong>,
              and code or repo names use <span className="preview-code">pallets/flask</span> in IBM
              Plex Mono.
            </p>
            <p className="text-muted" style={{ marginBottom: 0 }}>
              Muted text uses a lighter shade in dark mode so it still passes WCAG AA contrast.
            </p>
            <div className="swatch-list">
              {brandSwatches.map((swatch) => (
                <div className="swatch" key={swatch.name}>
                  <span
                    className="swatch-chip"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span>
                    {swatch.name} {swatch.hex}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card
            eyebrow="RULE FROM DESIGN.MD"
            title="Status has an icon and words"
            className="preview-span-2"
          >
            <div className="preview-row">
              <StatusBadge tone="success" label="Free to pick up" />
              <StatusBadge tone="warning" label="Assigned to someone" />
              <StatusBadge
                tone="neutral"
                label="Has open PR"
                icon={<GitPullRequest size={14} />}
              />
              <StatusBadge tone="danger" label="Repo looks inactive" />
            </div>
            <p className="text-muted" style={{ marginBottom: 0 }}>
              Never colour alone — our StatusBadge component requires words and always renders an
              icon beside them.
            </p>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default App
