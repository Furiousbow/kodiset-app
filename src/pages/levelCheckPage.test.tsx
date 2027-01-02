import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { createEmptyAnswers } from '../lib/levelCheck'
import { LevelCheckPage } from './LevelCheckPage'

const noop = () => {}

/** Extract a button's opening tag by matching part of its visible text. */
function buttonTagContaining(html: string, text: string): string {
  const buttons = html.match(/<button[^>]*>[\s\S]*?<\/button>/g) ?? []
  const found = buttons.find((b) => b.includes(text))
  if (!found) throw new Error(`Button containing "${text}" not found`)
  return found.slice(0, found.indexOf('>') + 1)
}

describe('LevelCheckPage markup', () => {
  it('renders the first question as the single h1 with Back and Continue, steady total 13, and Skip', () => {
    const html = renderToStaticMarkup(<LevelCheckPage onComplete={noop} repoName="pallets/flask" />)

    expect(html.match(/<h1/g)).toHaveLength(1)
    expect(html).toContain('<h1')
    expect(html).toContain('Which Git workflow have you used?')
    expect(html).toContain('Step 1 of 13')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuemax="13"')
    expect(html).toContain('aria-valuenow="1"')
    expect(html).toContain('pallets/flask')
    expect(html).toContain('Skip for now')
    expect(buttonTagContaining(html, 'Back')).toContain('disabled=""')
    expect(buttonTagContaining(html, 'Continue')).toContain('disabled=""')
    // Before language choice is confirmed, no future step is shown as skipped yet.
    expect(html).not.toContain('seg-skipped')

    // Hint is rendered BEFORE all options in DOM order (no negative-margin pull-up).
    expect(html.indexOf('level-hint')).toBeGreaterThan(0)
    expect(html.indexOf('level-hint')).toBeLessThan(html.indexOf('level-options'))
    expect(html.indexOf('level-hint')).toBeLessThan(html.indexOf('Never used Git'))
  })

  it('shows progress segments with skipped language-2 slots outlined when only 1 language is chosen', () => {
    const html = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={11}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['Python'] }}
      />,
    )
    expect(html).toContain('Step 12 of 13')
    expect(html).toContain('Hours per week you can spend?')
    // 4 skipped segments (3 slot-2 language steps) -> rendered as seg-skipped
    expect(html.match(/seg-skipped/g)).toHaveLength(3)

    // Hint text is strictly above the first hours option card in markup.
    expect(html.indexOf('level-hint')).toBeLessThan(html.indexOf('Less than 2'))
    expect(html.indexOf('level-hint')).toBeLessThan(html.indexOf('level-options'))
  })

  it('renders language picker counter, max-2 selection state, and enables Continue for 1-2 languages', () => {
    const emptyHtml = renderToStaticMarkup(
      <LevelCheckPage onComplete={noop} initialStepIndex={4} />,
    )
    expect(emptyHtml).toContain('0 of 2 selected')
    expect(buttonTagContaining(emptyHtml, 'Continue')).toContain('disabled=""')

    const twoHtml = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={4}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['Python', 'C++'] }}
      />,
    )
    expect(twoHtml).toContain('2 of 2 selected')
    expect(twoHtml).not.toContain('0 of 2 selected')
    expect(buttonTagContaining(twoHtml, 'Continue')).not.toContain('disabled=""')
    expect(twoHtml.match(/aria-pressed="true"/g)).toHaveLength(2)
    expect(twoHtml.match(/option-selected-word/g)).toHaveLength(2)
    expect(twoHtml).toContain('level-options-two')
  })

  it('allows Continue with zero checklist selections on multi-select tasks', () => {
    const html = renderToStaticMarkup(
      <LevelCheckPage onComplete={noop} initialStepIndex={3} />,
    )
    expect(html).toContain('Which of these have you done?')
    expect(buttonTagContaining(html, 'Continue')).not.toContain('disabled=""')
  })

  it('shows per-language question text and language chip for the active language slot', () => {
    const html = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={8}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['Python', 'HTML/CSS'] }}
      />,
    )
    expect(html).toContain('Largest program you have written in HTML/CSS?')
    expect(html).toContain('level-lang-chip">HTML/CSS</span>')
    expect(html).toContain('Step 9 of 13')
  })

  it('locks Continue on find-the-bug until guide is opened and a rubric card is picked (even 0)', () => {
    const base = { ...createEmptyAnswers(), languages: ['Python'] }

    const closedHtml = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={7}
        initialAnswers={base}
      />,
    )
    expect(closedHtml).toContain('def average(nums):')
    expect(closedHtml).toContain('id="bug-note"')
    expect(closedHtml).toContain('aria-expanded="false"')
    expect(closedHtml).not.toContain('Answer guide')
    expect(buttonTagContaining(closedHtml, 'Continue')).toContain('disabled=""')

    const guideNoPickHtml = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={7}
        initialAnswers={base}
        initialOpenGuides={{ Python: true }}
      />,
    )
    expect(guideNoPickHtml).toContain('role="region"')
    expect(guideNoPickHtml).toContain('3 points')
    expect(guideNoPickHtml).toContain('0 points')
    expect(guideNoPickHtml).toContain('aria-expanded="true"')
    expect(buttonTagContaining(guideNoPickHtml, 'Continue')).toContain('disabled=""')

    const zeroPickedHtml = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={7}
        initialAnswers={{ ...base, bugScore: { Python: 0 } }}
        initialOpenGuides={{ Python: true }}
      />,
    )
    expect(buttonTagContaining(zeroPickedHtml, 'Continue')).not.toContain('disabled=""')
    expect(zeroPickedHtml).toContain('aria-pressed="true"')

    // Hint sits above snippet and options.
    expect(zeroPickedHtml.indexOf('level-hint')).toBeLessThan(zeroPickedHtml.indexOf('code-snippet'))
  })

  it('uses dedicated HTML/CSS and SQL snippets on their bug screens', () => {
    const htmlCssHtml = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={7}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['HTML/CSS'] }}
      />,
    )
    expect(htmlCssHtml).toContain('var(--count)')

    const sqlHtml = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={7}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['SQL'] }}
      />,
    )
    expect(sqlHtml).toContain('COUNT(*)')
    expect(sqlHtml).not.toContain('def average')
  })

  it('renders Skip mode asking for a language, disabling Continue until one is picked, and showing starter label', () => {
    const emptySkip = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={4}
        initialSkipMode={true}
        initialSkipReturnIndex={1}
      />,
    )
    expect(emptySkip).toContain('level-skip-banner')
    expect(emptySkip).toContain('starter L1')
    expect(emptySkip).toContain('Finish with starter levels')
    expect(buttonTagContaining(emptySkip, 'Finish with starter levels')).toContain('disabled=""')
    expect(buttonTagContaining(emptySkip, 'Back')).not.toContain('disabled=""')
    expect(emptySkip).not.toContain('Skip for now')
    expect(emptySkip).toContain('Step 5 of 13')

    const pickedSkip = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={4}
        initialSkipMode={true}
        initialSkipReturnIndex={1}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['Rust'] }}
      />,
    )
    expect(
      buttonTagContaining(pickedSkip, 'Finish with starter levels'),
    ).not.toContain('disabled=""')
  })

  it('contains no emojis in its markup', () => {
    const html = renderToStaticMarkup(
      <LevelCheckPage
        onComplete={noop}
        initialStepIndex={7}
        initialAnswers={{ ...createEmptyAnswers(), languages: ['Rust'] }}
        initialOpenGuides={{ Rust: true }}
      />,
    )
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u)
  })
})
