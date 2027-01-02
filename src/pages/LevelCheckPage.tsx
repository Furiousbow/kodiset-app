import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  FolderGit2,
  Info,
  Lightbulb,
} from 'lucide-react'
import { Button } from '../components/Button'
import {
  BUG_RUBRIC_OPTIONS,
  LANGUAGES_STEP_INDEX,
  MAX_LANGUAGES,
  STEPS,
  TOTAL_STEPS,
  canContinue,
  computeProfile,
  createEmptyAnswers,
  getBugExample,
  getNextStepIndex,
  getPreviousStepIndex,
  getStepContent,
  isOptionSelected,
  selectOption,
  setBugNote,
  starterProfile,
  toggleLanguage,
  type LevelAnswers,
  type Profile,
} from '../lib/levelCheck'
import './LevelCheckPage.css'

interface LevelCheckPageProps {
  onComplete: (profile: Profile) => void
  /** Display-only repository name for context (e.g. "pallets/flask"). */
  repoName?: string
  /** Optional initial state hooks for deterministic rendering tests. */
  initialAnswers?: LevelAnswers
  initialStepIndex?: number
  initialSkipMode?: boolean
  initialSkipReturnIndex?: number
  initialOpenGuides?: Record<string, boolean>
}

export function LevelCheckPage({
  onComplete,
  repoName,
  initialAnswers,
  initialStepIndex = 0,
  initialSkipMode = false,
  initialSkipReturnIndex = 0,
  initialOpenGuides,
}: LevelCheckPageProps) {
  const [answers, setAnswers] = useState<LevelAnswers>(
    () => initialAnswers ?? createEmptyAnswers(),
  )
  const [stepIndex, setStepIndex] = useState(initialStepIndex)
  const [skipMode, setSkipMode] = useState(initialSkipMode)
  const [skipReturnIndex, setSkipReturnIndex] = useState(initialSkipReturnIndex)
  const [openGuides, setOpenGuides] = useState<Record<string, boolean>>(
    () => initialOpenGuides ?? {},
  )
  const [limitNotice, setLimitNotice] = useState('')

  const questionRef = useRef<HTMLHeadingElement>(null)

  // Each question change moves focus to its <h1> and starts at the top of the panel.
  useEffect(() => {
    questionRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [stepIndex])

  const currentStep = STEPS[stepIndex]
  if (!currentStep) return null

  const content = getStepContent(currentStep, answers)
  const activeLang =
    currentStep.languageSlot !== undefined ? answers.languages[currentStep.languageSlot] : undefined
  const languageCount = answers.languages.length
  const prevIndex = getPreviousStepIndex(stepIndex, languageCount)
  const nextIndex = getNextStepIndex(stepIndex, languageCount)
  const continueEnabled = canContinue(currentStep, answers)
  const backDisabled = !skipMode && prevIndex === null

  const isSkipFinish = skipMode && currentStep.kind === 'languages'
  const continueLabel = isSkipFinish
    ? 'Finish with starter levels'
    : nextIndex === null
      ? 'See my profile'
      : 'Continue'

  const guideOpen = activeLang ? Boolean(openGuides[activeLang]) : false
  const twoColumn = content.multi && content.options.length >= 5

  function handleOptionClick(optionLabel: string, optionIndex: number) {
    if (currentStep.kind === 'languages') {
      const result = toggleLanguage(answers.languages, optionLabel)
      if (result.limitReached) {
        setLimitNotice(
          `You can pick up to ${MAX_LANGUAGES} languages. Deselect one to choose a different language.`,
        )
        return
      }
      setLimitNotice('')
      setAnswers((prev) => ({ ...prev, languages: result.next }))
      return
    }

    setLimitNotice('')
    setAnswers((prev) => selectOption(prev, currentStep, optionLabel, optionIndex))
  }

  function handleContinue() {
    if (!canContinue(currentStep, answers)) return

    if (skipMode) {
      onComplete(starterProfile(answers.languages))
      return
    }

    if (nextIndex === null) {
      onComplete(computeProfile(answers))
    } else {
      setLimitNotice('')
      setStepIndex(nextIndex)
    }
  }

  function handleBack() {
    setLimitNotice('')

    if (skipMode) {
      setSkipMode(false)
      if (stepIndex !== skipReturnIndex) {
        setStepIndex(skipReturnIndex)
      } else {
        questionRef.current?.focus({ preventScroll: true })
      }
      return
    }

    if (prevIndex !== null) setStepIndex(prevIndex)
  }

  function handleSkip() {
    setSkipReturnIndex(stepIndex)
    setSkipMode(true)
    setLimitNotice('')
    if (stepIndex !== LANGUAGES_STEP_INDEX) {
      setStepIndex(LANGUAGES_STEP_INDEX)
    } else {
      questionRef.current?.focus({ preventScroll: true })
    }
  }

  function renderOptionCard(
    optionLabel: string,
    optionIndex: number,
    rightMeta?: string,
  ) {
    const selected = isOptionSelected(currentStep, optionLabel, optionIndex, answers)
    const indicatorClass = [
      'option-indicator',
      currentStep.multi ? '' : 'option-indicator-round',
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <button
        key={optionLabel}
        type="button"
        className={`level-option-card${selected ? ' is-selected' : ''}`}
        aria-pressed={selected}
        onClick={() => handleOptionClick(optionLabel, optionIndex)}
      >
        <span className={indicatorClass} aria-hidden="true">
          {selected &&
            (currentStep.multi ? (
              <Check size={14} strokeWidth={3} />
            ) : (
              <span className="option-dot" />
            ))}
        </span>

        <span className="option-label">{optionLabel}</span>

        {(rightMeta || selected) && (
          <span className="option-side">
            {rightMeta && <span className="option-meta">{rightMeta}</span>}
            {selected && <span className="option-selected-word">Selected</span>}
          </span>
        )}
      </button>
    )
  }

  return (
    <section className="level-section container" aria-label="Level check">
      <div className="level-topbar">
        {repoName ? (
          <p className="level-context">
            <FolderGit2 size={15} aria-hidden="true" />
            <span>{repoName}</span>
          </p>
        ) : (
          <span />
        )}

        {!(skipMode && currentStep.kind === 'languages') && (
          <Button
            variant="ghost"
            size="sm"
            className="level-skip-btn"
            onClick={handleSkip}
          >
            Skip for now <ArrowRight size={15} aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className="level-meta">
        <div className="level-meta-left">
          <span className="eyebrow level-group">{content.group}</span>
          {content.language && (
            <span className="level-lang-chip">{content.language}</span>
          )}
        </div>
        <span className="level-step-count">
          Step {stepIndex + 1} of {TOTAL_STEPS}
        </span>
      </div>

      <div
        className="level-progress"
        role="progressbar"
        aria-label="Level check progress"
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
        aria-valuenow={stepIndex + 1}
        aria-valuetext={`Step ${stepIndex + 1} of ${TOTAL_STEPS}`}
        aria-describedby="level-progress-note"
      >
        {STEPS.map((s) => {
          // Only mark slot-2 steps "skipped" once the user has confirmed languages and moved on.
          const skipped =
            stepIndex > LANGUAGES_STEP_INDEX &&
            s.languageSlot === 1 &&
            languageCount < 2
          const stateClass = skipped
            ? 'seg-skipped'
            : s.index <= stepIndex
              ? 'seg-reached'
              : 'seg-todo'
          return (
            <span
              key={s.index}
              className={`level-progress-seg ${stateClass}`}
              aria-hidden="true"
            />
          )
        })}
      </div>
      <p id="level-progress-note" className="sr-only">
        Outlined segments are second-language questions skipped because you chose fewer than two
        languages. The total stays {TOTAL_STEPS}.
      </p>

      {skipMode && (
        <p className="level-skip-banner">
          <Info size={16} aria-hidden="true" />
          <span>
            Pick your language(s) to finish. Skipped questions use starter L1 (Starting) levels so
            issues can still match a language you chose. Press Back to return to the full check.
          </span>
        </p>
      )}

      <h1
        id="level-question-title"
        ref={questionRef}
        tabIndex={-1}
        className="level-question"
      >
        {content.question}
      </h1>

      <div className="level-hint-row">
        <p className="level-hint" id="level-question-hint">
          {content.hint}
        </p>
        {currentStep.kind === 'languages' && (
          <span className="level-selected-count">
            {answers.languages.length} of {MAX_LANGUAGES} selected
          </span>
        )}
      </div>

      {limitNotice && (
        <p className="level-notice" role="status">
          <Info size={16} aria-hidden="true" />
          <span>{limitNotice}</span>
        </p>
      )}

      {currentStep.kind === 'bug' ? (
        <div className="level-bug-body">
          <pre className="code-snippet">
            <code>{content.code}</code>
          </pre>

          <label className="bug-note-label" htmlFor="bug-note">
            Your explanation (optional)
          </label>
          <textarea
            id="bug-note"
            className="bug-note-input"
            rows={2}
            spellCheck={false}
            placeholder="Describe what goes wrong and how you would fix it..."
            value={activeLang ? (answers.bugNote[activeLang] ?? '') : ''}
            onChange={(event) => {
              if (activeLang) {
                setAnswers((prev) => setBugNote(prev, activeLang, event.target.value))
              }
            }}
          />

          <div>
            <Button
              variant="outline"
              className="guide-toggle-btn"
              aria-expanded={guideOpen}
              aria-controls="bug-guide-region"
              onClick={() => {
                if (activeLang) {
                  setOpenGuides((prev) => ({ ...prev, [activeLang]: !prev[activeLang] }))
                }
              }}
            >
              <BookOpen size={16} aria-hidden="true" />
              {guideOpen ? 'Hide answer guide' : 'Show answer guide'}
            </Button>
          </div>

          {guideOpen ? (
            <>
              <div id="bug-guide-region" className="bug-guide-box" role="region" aria-label="Answer guide">
                <p className="bug-guide-title">
                  <Lightbulb size={16} aria-hidden="true" />
                  <span>Answer guide</span>
                </p>
                <p className="bug-guide-text">
                  {activeLang ? getBugExample(activeLang).guide : ''}
                </p>
              </div>

              <div
                className="level-options"
                role="group"
                aria-label="Which rubric line matches your answer?"
                aria-describedby="level-question-hint"
              >
                {BUG_RUBRIC_OPTIONS.map((option, idx) =>
                  renderOptionCard(
                    option.label,
                    idx,
                    `${option.score} ${option.score === 1 ? 'point' : 'points'}`,
                  ),
                )}
              </div>
            </>
          ) : (
            <p className="bug-locked-note">
              <Info size={15} aria-hidden="true" />
              <span>Open the answer guide above to choose a score and enable Continue.</span>
            </p>
          )}
        </div>
      ) : (
        <div
          className={`level-options${twoColumn ? ' level-options-two' : ''}`}
          role="group"
          aria-label={content.question}
          aria-describedby="level-question-hint"
        >
          {content.options.map((label, idx) => renderOptionCard(label, idx))}
        </div>
      )}

      <div className="level-actions">
        <Button
          variant="outline"
          className="level-back-btn"
          onClick={handleBack}
          disabled={backDisabled}
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back
        </Button>
        <Button
          className="level-continue-btn"
          onClick={handleContinue}
          disabled={!continueEnabled}
        >
          {continueLabel} <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <p className="level-footnote">
        Checked in code from your answers. Nothing is sent to a server.
      </p>
    </section>
  )
}
