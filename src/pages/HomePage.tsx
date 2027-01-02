import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { AlertCircle, ArrowRight, CircleHelp, FolderGit2, Lightbulb } from 'lucide-react'
import { Button } from '../components/Button'
import {
  formatRepoName,
  parseRepo,
  repoToUrl,
  type RepoRef,
} from '../lib/parseRepo'
import './HomePage.css'

interface HomePageProps {
  onAnalyze: (repo: RepoRef) => void
  /** True only when returning home from a submitted repo — never on first page load. */
  focusInputOnMount?: boolean
}

const EXAMPLES: RepoRef[] = [
  { owner: 'vitejs', repo: 'vite' },
  { owner: 'pallets', repo: 'flask' },
  { owner: 'rust-lang', repo: 'rust' },
]

const PROCESS_STEPS = [
  'Paste a repo',
  'Take the short level check',
  'Get your plan',
  'Ask for the issue',
]

export function HomePage({ onAnalyze, focusInputOnMount = false }: HomePageProps) {
  // Controlled form state: React state is the single source of truth for the input box.
  const [repoUrl, setRepoUrl] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Restore keyboard focus to the input when the user returns home from another screen.
  useEffect(() => {
    if (focusInputOnMount) inputRef.current?.focus()
  }, [focusInputOnMount])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // stop browser page reload on form submit

    const parsed = parseRepo(repoUrl)
    if (!parsed) {
      setError('Enter a valid GitHub repo link, like github.com/vitejs/vite or vitejs/vite.')
      return
    }

    setError('')
    onAnalyze(parsed)
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    setRepoUrl(event.target.value)
    // Clear stale error as soon as the user edits, so red doesn't linger.
    if (error) setError('')
  }

  function handleExampleClick(example: RepoRef) {
    setRepoUrl(repoToUrl(example))
    if (error) setError('')
  }

  return (
    <>
      <section className="hero">
        <div className="hero-content container">
          <p className="eyebrow hero-kicker">
            <span className="hero-dot" aria-hidden="true" />
            Open source, one step at a time
          </p>

          <h1 className="hero-title">
            Contribute with
            <br />
            <span className="hero-title-accent">a plan.</span>
          </h1>

          <p className="hero-sub">
            Paste a repository. Get one clear first contribution, matched to your level.
          </p>

          <form className={`repo-entry${error ? ' has-error' : ''}`} onSubmit={handleSubmit} noValidate>
            <div className="repo-input-wrap">
              <FolderGit2 size={20} aria-hidden="true" />
              <input
                ref={inputRef}
                id="repo-url"
                className="repo-input"
                type="text"
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
                enterKeyHint="go"
                aria-label="GitHub repository URL"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'repo-url-error' : undefined}
                placeholder="https://github.com/owner/repo"
                value={repoUrl}
                onChange={handleInputChange}
              />
            </div>

            <Button type="submit">
              Analyze repository <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </form>

          {error && (
            <p className="repo-error" id="repo-url-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <div className="examples">
            <span className="examples-label">Try a repository</span>
            {EXAMPLES.map((example) => {
              const name = formatRepoName(example)
              return (
                <button
                  key={name}
                  type="button"
                  className="example-chip"
                  onClick={() => handleExampleClick(example)}
                >
                  {name}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      <section className="process-section container" aria-labelledby="how-it-works-title">
        <div className="section-intro">
          <p className="eyebrow">A small, practical workflow</p>
          <h2 id="how-it-works-title">From repo link to your first PR.</h2>
        </div>

        <ol className="process-steps">
          {PROCESS_STEPS.map((label, index) => (
            <li className="process-step" key={label}>
              <span className="step-top">
                <span className="step-number">{String(index + 1).padStart(2, '0')}</span>
                {index < PROCESS_STEPS.length - 1 && (
                  <ArrowRight className="process-arrow" size={16} aria-hidden="true" />
                )}
              </span>
              <span className="step-label">{label}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="why-band" aria-labelledby="why-kodiset-title">
        <div className="why-inner container">
          <div className="why-heading">
            <p className="eyebrow">Why Kodiset exists</p>
            <h2 id="why-kodiset-title">Good first contributions should feel possible.</h2>
          </div>

          <div className="why-copy">
            <article className="why-item">
              <div className="why-icon" aria-hidden="true">
                <CircleHelp size={19} />
              </div>
              <div>
                <h3>Starting is hard</h3>
                <p>
                  It is not obvious where to begin. Issues may already be taken, the project may be
                  quiet, and every repository has its own rules.
                </p>
              </div>
            </article>

            <article className="why-item">
              <div className="why-icon" aria-hidden="true">
                <Lightbulb size={19} />
              </div>
              <div>
                <h3>Understand what you ship</h3>
                <p>
                  AI can help with code, but a contribution is yours when you can explain the change.
                  Kodiset focuses on the why, not a paste-ready patch.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}
