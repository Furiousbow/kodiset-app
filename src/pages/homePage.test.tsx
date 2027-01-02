import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { HomePage } from './HomePage'

describe('HomePage markup', () => {
  const html = renderToStaticMarkup(<HomePage onAnalyze={() => {}} />)

  it('renders headline, one-line subtitle, repo input, and submit button', () => {
    expect(html).toContain('<h1')
    expect(html).toContain('Contribute with')
    expect(html).toContain('a plan.')
    expect(html).toContain('Paste a repository. Get one clear first contribution, matched to your level.')
    expect(html).toContain('aria-label="GitHub repository URL"')
    expect(html).toContain('placeholder="https://github.com/owner/repo"')
    expect(html).toContain('type="submit"')
    expect(html).toContain('Analyze repository')
  })

  it('starts with an empty controlled input and no error alert', () => {
    expect(html).toContain('value=""')
    expect(html).not.toContain('role="alert"')
    expect(html).not.toContain('has-error')
  })

  it('renders the three example chips as type="button" (never form submitters)', () => {
    for (const chip of ['vitejs/vite', 'pallets/flask', 'rust-lang/rust']) {
      expect(html).toContain(chip)
    }
    const chipButtons = html.match(/<button type="button" class="example-chip">[^<]+<\/button>/g)
    expect(chipButtons).toEqual([
      '<button type="button" class="example-chip">vitejs/vite</button>',
      '<button type="button" class="example-chip">pallets/flask</button>',
      '<button type="button" class="example-chip">rust-lang/rust</button>',
    ])
  })

  it('renders the 4-step strip as an ordered list', () => {
    expect(html).toContain('<ol class="process-steps">')
    expect(html).toContain('Paste a repo')
    expect(html).toContain('Take the short level check')
    expect(html).toContain('Get your plan')
    expect(html).toContain('Ask for the issue')
  })

  it('renders the Why band with its heading and two reasons', () => {
    expect(html).toContain('Why Kodiset exists')
    expect(html).toContain('Good first contributions should feel possible.')
    expect(html).toContain('Starting is hard')
    expect(html).toContain('Understand what you ship')
  })
})
