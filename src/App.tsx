import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Button } from './components/Button'
import { Card } from './components/Card'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { formatRepoName, repoToUrl, type RepoRef } from './lib/parseRepo'
import {
  getBrowserStorage,
  getInitialBrowserTheme,
  nextTheme,
  saveTheme,
  type Theme,
} from './lib/theme'
import { HomePage } from './pages/HomePage'

/** Jump straight to the top on screen changes (no mid-transition scroll animation). */
function scrollToTopNow() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialBrowserTheme)
  const [settingsNoteOpen, setSettingsNoteOpen] = useState(false)
  // Set when HomePage's form submits a valid repo. Feature 04 will navigate to Level check instead.
  const [activeRepo, setActiveRepo] = useState<RepoRef | null>(null)
  // Counts explicit "return home" actions so HomePage focuses the input box only on return, never first load.
  const [returnHomeCount, setReturnHomeCount] = useState(0)
  const acceptedTitleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Move keyboard/screen-reader focus to the new screen's <h1> instead of dropping it on <body>.
  useEffect(() => {
    if (activeRepo) {
      acceptedTitleRef.current?.focus()
    }
  }, [activeRepo])

  function handleToggleTheme() {
    const next = nextTheme(theme)
    setTheme(next)
    saveTheme(getBrowserStorage(), next)
  }

  function handleGoHome() {
    setSettingsNoteOpen(false)
    if (activeRepo) {
      setReturnHomeCount((count) => count + 1)
      setActiveRepo(null)
    }
    scrollToTopNow()
  }

  function handleAnalyze(repo: RepoRef) {
    setActiveRepo(repo)
    scrollToTopNow()
  }

  function handleTryAnother() {
    setReturnHomeCount((count) => count + 1)
    setActiveRepo(null)
    scrollToTopNow()
  }

  return (
    <div className="app-shell">
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setSettingsNoteOpen(true)}
        onGoHome={handleGoHome}
      />

      <main className="app-main">
        {settingsNoteOpen && (
          <div className="settings-note-wrap container">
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

        {activeRepo ? (
          <div className="next-step-wrap container">
            <Card
              eyebrow="Repository accepted"
              title={formatRepoName(activeRepo)}
              headingAs="h1"
              titleRef={acceptedTitleRef}
              highlight
            >
              <p className="text-muted">
                Your link is valid. This is where the <strong>Level check (Feature 04)</strong> screen
                plugs in next. No GitHub requests have been sent yet.
              </p>
              <p>
                <code className="next-step-url">{repoToUrl(activeRepo)}</code>
              </p>
              <div className="next-step-actions">
                <Button onClick={handleTryAnother}>Try another repository</Button>
                <a
                  className="next-step-link"
                  href={repoToUrl(activeRepo)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open on GitHub <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </Card>
          </div>
        ) : (
          <HomePage
            key={returnHomeCount}
            focusInputOnMount={returnHomeCount > 0}
            onAnalyze={handleAnalyze}
          />
        )}
      </main>

      <Footer />
    </div>
  )
}

export default App
