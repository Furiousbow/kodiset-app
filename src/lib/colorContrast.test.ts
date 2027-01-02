import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { contrastRatio, hexToRgb, relativeLuminance } from './colorContrast'

/** Read the real CSS custom properties so tests check what the browser actually loads. */
function readCssBlock(css: string, selector: string): Record<string, string> {
  const escaped = selector.replace('.', '\\.')
  const match = css.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\}`))
  if (!match) throw new Error(`Selector not found in tokens.css: ${selector}`)

  const tokens: Record<string, string> = {}
  for (const rawLine of match[1].split('\n')) {
    const line = rawLine.replace(/\/\*.*?\*\//g, '').trim()
    const propMatch = line.match(/^(--[a-z0-9-]+)\s*:\s*([^;]+);/i)
    if (propMatch) tokens[propMatch[1]] = propMatch[2].trim()
  }
  return tokens
}

const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8')
const rootVars = readCssBlock(css, ':root')
// .dark overrides only some :root variables; CSS inheritance merges them.
const lightVars = rootVars
const darkVars = { ...rootVars, ...readCssBlock(css, '.dark') }

const WCAG_AA_TEXT = 4.5
const WCAG_AA_LARGE_OR_UI = 3

describe('contrast math', () => {
  it('computes known black/white reference values', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 1)
    expect(contrastRatio('#FFFFFF', '#FFFFFF')).toBeCloseTo(1, 5)
    expect(relativeLuminance('#FFFFFF')).toBeCloseTo(1, 5)
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 5)
  })

  it('is symmetric regardless of argument order and supports 3-digit hex', () => {
    expect(contrastRatio('#1B7A4D', '#FFFFFF')).toBeCloseTo(contrastRatio('#FFFFFF', '#1B7A4D'), 8)
    expect(hexToRgb('#1B7')).toEqual(hexToRgb('#11BB77'))
  })

  it('throws on malformed hex strings instead of returning NaN', () => {
    expect(() => hexToRgb('#12345')).toThrow()
    expect(() => hexToRgb('green')).toThrow()
  })
})

describe('Design.md tokens are present in tokens.css', () => {
  it('uses the exact core hex values from the Design note', () => {
    expect(lightVars['--primary']).toBe('#1B7A4D')
    expect(lightVars['--bg']).toBe('#F5F7F6')
    expect(lightVars['--card']).toBe('#FFFFFF')
    expect(lightVars['--border']).toBe('#D5E0D8')
    expect(lightVars['--text']).toBe('#1C2420')
    expect(lightVars['--text-muted']).toBe('#5E6B64')
    expect(lightVars['--mint']).toBe('#4FD08F')
    expect(lightVars['--taken-color']).toBe('#B7791F')
    expect(lightVars['--danger-color']).toBe('#B42318')

    expect(darkVars['--bg']).toBe('#10231B')
    expect(darkVars['--text']).toBe('#E8F1EA')
    expect(darkVars['--primary']).toBe('#4FD08F')
  })
})

describe.each([
  ['light', lightVars],
  ['dark', darkVars],
] as const)('%s theme readability (WCAG AA)', (_name, vars) => {
  const textPairs: Array<[string, string]> = [
    ['--text', '--bg'],
    ['--text', '--card'],
    ['--text-muted', '--bg'],
    ['--text-muted', '--card'],
    ['--primary', '--bg'],
    ['--primary', '--card'],
    ['--on-primary', '--primary'],
    ['--on-accent', '--accent'],
    ['--taken-text', '--taken-bg'],
    ['--danger-text', '--danger-bg'],
  ]

  it.each(textPairs)('%s on %s is at least 4.5:1', (fgVar, bgVar) => {
    const ratio = contrastRatio(vars[fgVar], vars[bgVar])
    expect(ratio).toBeGreaterThanOrEqual(WCAG_AA_TEXT)
  })

  it('focus ring (--primary) is at least 3:1 against page and card backgrounds', () => {
    expect(contrastRatio(vars['--primary'], vars['--bg'])).toBeGreaterThanOrEqual(WCAG_AA_LARGE_OR_UI)
    expect(contrastRatio(vars['--primary'], vars['--card'])).toBeGreaterThanOrEqual(
      WCAG_AA_LARGE_OR_UI,
    )
  })
})
