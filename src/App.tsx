import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { Button } from './components/Button'
import { Card } from './components/Card'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HOURS_OPTIONS, LEVEL_LABELS, type Profile } from './lib/levelCheck'
import { formatRepoName, repoToUrl, type RepoRef } from './lib/parseRepo'
import {
  getBrowserStorage,
  getInitialBrowserTheme,
  nextTheme,
  saveTheme,
  type Theme,
} from './lib/theme'
import { HomePage } from './pages/HomePage'
import { LevelCheckPage } from './pages/LevelCheckPage'

type AppScreen = 'home' | 'accepted' | 'level' | 'level-result'

/** Jump straight to the top on screen changes (no mid-transition scroll animation). */
function scrollToTopNow() {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
}

function App() {
  const [theme, setTheme] = useState<Theme>(getInitialBrowserTheme)
  const [settingsNoteOpen, setSettingsNoteOpen] = useState(false)
  const [screen, setScreen] = useState<AppScreen>('home')
  // Set when HomePage's form submits a valid repo.
  const [activeRepo, setActiveRepo] = useState<RepoRef | null>(null)
  // Result of Feature 04, held in memory until Feature 05 builds the real Profile card.
  const [levelProfile, setLevelProfile] = useState<Profile | null>(null)
  const [levelRunId, setLevelRunId] = useState(0)
  // Counts explicit "return home" actions so HomePage focuses the input box only on return, never first load.
  const [returnHomeCount, setReturnHomeCount] = useState(0)
  const acceptedTitleRef = useRef<HTMLHeadingElement>(null)
  const resultTitleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  // Move keyboard/screen-reader focus to the new screen's <h1> instead of dropping it on <body>.
  // (LevelCheckPage focuses its own question <h1> on mount and step changes.)
  useEffect(() => {
    if (screen === 'accepted') {
      acceptedTitleRef.current?.focus()
    } else if (screen === 'level-result') {
      resultTitleRef.current?.focus()
    }
  }, [screen])

  function handleToggleTheme() {
    const next = nextTheme(theme)
    setTheme(next)
    saveTheme(getBrowserStorage(), next)
  }

  function resetToHome() {
    setReturnHomeCount((count) => count + 1)
    setScreen('home')
    setActiveRepo(null)
    setLevelProfile(null)
    scrollToTopNow()
  }

  function handleGoHome() {
    setSettingsNoteOpen(false)
    if (screen !== 'home') {
      resetToHome()
    } else {
      scrollToTopNow()
    }
  }

  function handleAnalyze(repo: RepoRef) {
    setActiveRepo(repo)
    setLevelProfile(null)
    setScreen('accepted')
    scrollToTopNow()
  }

  function handleStartLevel() {
    setLevelRunId((count) => count + 1)
    setScreen('level')
    scrollToTopNow()
  }

  function handleLevelComplete(profile: Profile) {
    setLevelProfile(profile)
    setScreen('level-result')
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

        {screen === 'home' && (
          <HomePage
            key={returnHomeCount}
            focusInputOnMount={returnHomeCount > 0}
            onAnalyze={handleAnalyze}
          />
        )}

        {screen === 'accepted' && activeRepo && (
          <div className="next-step-wrap container">
            <Card
              eyebrow="Repository accepted"
              title={formatRepoName(activeRepo)}
              headingAs="h1"
              titleRef={acceptedTitleRef}
              highlight
            >
              <p className="text-muted">
                Your link is valid. Next is a short <strong>Level check</strong> so issues can be
                matched to your experience. No GitHub requests have been sent yet.
              </p>
              <p>
                <code className="next-step-url">{repoToUrl(activeRepo)}</code>
              </p>
              <div className="next-step-actions">
                <Button onClick={handleStartLevel}>
                  Start level check <ArrowRight size={16} aria-hidden="true" />
                </Button>
                <Button variant="outline" onClick={resetToHome}>
                  Try another repository
                </Button>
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
        )}

        {screen === 'level' && activeRepo && (
          <LevelCheckPage
            key={levelRunId}
            repoName={formatRepoName(activeRepo)}
            onComplete={handleLevelComplete}
          />
        )}

        {screen === 'level-result' && levelProfile && (
          <div className="next-step-wrap container">
            <Card
              eyebrow={
                activeRepo
                  ? `Level check complete · ${formatRepoName(activeRepo)}`
                  : 'Level check complete'
              }
              title="Your starting levels"
              headingAs="h1"
              titleRef={resultTitleRef}
              highlight
            >
              <p className="level-result-status">
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>Levels calculated in code from your answers.</span>
              </p>
              <p className="text-muted">
                This is a temporary summary card. Feature 05 replaces it with the full Profile card
                (5-part meters, Continue button, and save on reload).
              </p>

              <dl className="level-result-list">
                <div className="level-result-row">
                  <dt>Git workflow</dt>
                  <dd>
                    <span className="level-badge">L{levelProfile.git}</span>{' '}
                    {LEVEL_LABELS[levelProfile.git - 1]}
                  </dd>
                </div>
                <div className="level-result-row">
                  <dt>Collaboration</dt>
                  <dd>
                    <span className="level-badge">L{levelProfile.collab}</span>{' '}
                    {LEVEL_LABELS[levelProfile.collab - 1]}
                  </dd>
                </div>
                <div className="level-result-row">
                  <dt>Languages</dt>
                  <dd>
                    <ul className="level-result-langs">
                      {Object.entries(levelProfile.languages).map(([lang, level]) => (
                        <li key={lang}>
                          <span className="level-result-lang-name">{lang}</span>
                          <span className="level-badge">L{level}</span>{' '}
                          {LEVEL_LABELS[level - 1]}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div className="level-result-row">
                  <dt>Hours per week</dt>
                  <dd>
                    {HOURS_OPTIONS.find((h) => h.value === levelProfile.hours)?.label ??
                      levelProfile.hours}
                  </dd>
                </div>
                <div className="level-result-row">
                  <dt>Interests</dt>
                  <dd>
                    {levelProfile.interests.length > 0
                      ? levelProfile.interests.join(', ')
                      : 'No specific areas selected'}
                  </dd>
                </div>
              </dl>

              <div className="next-step-actions">
                <Button onClick={handleStartLevel}>Retake level check</Button>
                <Button variant="outline" onClick={resetToHome}>
                  Try another repository
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}

export default App
