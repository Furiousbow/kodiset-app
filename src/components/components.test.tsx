import { renderToStaticMarkup } from 'react-dom/server'
import { GitPullRequest } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { Button } from './Button'
import { Card } from './Card'
import { Footer } from './Footer'
import { Header } from './Header'
import { StatusBadge } from './StatusBadge'

describe('Button', () => {
  it('defaults to type="button" so it never submits a form accidentally', () => {
    const html = renderToStaticMarkup(<Button>Save</Button>)
    expect(html).toContain('type="button"')
  })

  it('allows type="submit" override and applies variant classes', () => {
    const html = renderToStaticMarkup(
      <Button variant="outline" size="sm" type="submit" disabled>
        Cancel
      </Button>,
    )
    expect(html).toContain('type="submit"')
    expect(html).toContain('btn-outline')
    expect(html).toContain('btn-sm')
    expect(html).toContain('disabled=""')
  })
})

describe('Card', () => {
  it('renders eyebrow, title, and children when given', () => {
    const html = renderToStaticMarkup(
      <Card eyebrow="STEP 02" title="Buttons" highlight>
        <p>Inner content</p>
      </Card>,
    )
    expect(html).toContain('STEP 02')
    expect(html).toContain('Buttons')
    expect(html).toContain('Inner content')
    expect(html).toContain('card-highlight')
  })

  it('omits heading markup when no title is passed', () => {
    const html = renderToStaticMarkup(<Card>Plain body</Card>)
    expect(html).not.toContain('<h2')
    expect(html).toContain('Plain body')
  })

  it('defaults to <h2> but supports headingAs="h1" and a programmatic-focus titleRef', () => {
    const defaultHtml = renderToStaticMarkup(<Card title="Default heading">Body</Card>)
    expect(defaultHtml).toContain('<h2 class="card-title">Default heading</h2>')

    const ref = { current: null }
    const h1Html = renderToStaticMarkup(
      <Card title="Page heading" headingAs="h1" titleRef={ref}>
        Body
      </Card>,
    )
    expect(h1Html).not.toContain('<h2')
    expect(h1Html).toMatch(/<h1[^>]*tabindex="-1"[^>]*class="card-title"[^>]*>Page heading<\/h1>/)
  })
})

describe('StatusBadge', () => {
  it('always renders both an icon and words (never colour alone)', () => {
    for (const tone of ['success', 'warning', 'danger', 'neutral'] as const) {
      const html = renderToStaticMarkup(<StatusBadge tone={tone} label="Has open PR" />)
      expect(html).toContain('<svg')
      expect(html).toContain('Has open PR')
    }
  })

  it('accepts a custom icon while keeping the words', () => {
    const html = renderToStaticMarkup(
      <StatusBadge tone="neutral" label="Has open PR" icon={<GitPullRequest size={14} />} />,
    )
    expect(html).toContain('<svg')
    expect(html).toContain('Has open PR')
  })
})

describe('Header', () => {
  const noop = () => {}

  it('renders brand, theme toggle, and Settings with accessible labels', () => {
    const lightHtml = renderToStaticMarkup(
      <Header theme="light" onToggleTheme={noop} onOpenSettings={noop} />,
    )
    expect(lightHtml).toContain('Kodiset')
    expect(lightHtml).toContain('aria-label="Switch to dark mode"')
    expect(lightHtml).toContain('Settings')

    const darkHtml = renderToStaticMarkup(
      <Header theme="dark" onToggleTheme={noop} onOpenSettings={noop} />,
    )
    expect(darkHtml).toContain('aria-label="Switch to light mode"')
  })
})

describe('Footer', () => {
  it('credits Team Clover and links safely to the GitHub repo in a new tab', () => {
    const html = renderToStaticMarkup(<Footer />)
    expect(html).toContain('Team Clover')
    expect(html).toContain('href="https://github.com/Furiousbow/kodiset-app"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('target="_blank"')
  })
})
