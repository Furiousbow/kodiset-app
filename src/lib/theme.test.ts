import { describe, expect, it } from 'vitest'
import {
  loadTheme,
  nextTheme,
  parseStoredTheme,
  resolveInitialTheme,
  saveTheme,
  THEME_STORAGE_KEY,
  type StorageLike,
} from './theme'

/** Tiny in-memory localStorage stand-in so tests run in Node without a browser. */
function createFakeStorage(initial: Record<string, string> = {}): StorageLike & {
  data: Record<string, string>
} {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value
    },
  }
}

describe('parseStoredTheme', () => {
  it('accepts only light and dark', () => {
    expect(parseStoredTheme('light')).toBe('light')
    expect(parseStoredTheme('dark')).toBe('dark')
  })

  it('rejects null, empty, or corrupted values', () => {
    expect(parseStoredTheme(null)).toBeNull()
    expect(parseStoredTheme('')).toBeNull()
    expect(parseStoredTheme('blue')).toBeNull()
    expect(parseStoredTheme('Dark')).toBeNull()
  })
})

describe('resolveInitialTheme', () => {
  it('uses a saved choice even when it disagrees with the device setting', () => {
    expect(resolveInitialTheme('dark', false)).toBe('dark')
    expect(resolveInitialTheme('light', true)).toBe('light')
  })

  it('follows the device setting when nothing is saved', () => {
    expect(resolveInitialTheme(null, true)).toBe('dark')
    expect(resolveInitialTheme(null, false)).toBe('light')
  })

  it('falls back to device setting when stored text is invalid', () => {
    expect(resolveInitialTheme('neon-purple', true)).toBe('dark')
    expect(resolveInitialTheme('neon-purple', false)).toBe('light')
  })
})

describe('nextTheme', () => {
  it('toggles between light and dark', () => {
    expect(nextTheme('light')).toBe('dark')
    expect(nextTheme('dark')).toBe('light')
  })
})

describe('loadTheme and saveTheme with storage', () => {
  it('remembers a saved choice across a fresh load', () => {
    const storage = createFakeStorage()
    saveTheme(storage, 'dark')
    expect(storage.data[THEME_STORAGE_KEY]).toBe('dark')
    expect(loadTheme(storage, false)).toBe('dark')
  })

  it('defaults to the OS theme before the user ever toggles', () => {
    const storage = createFakeStorage()
    expect(loadTheme(storage, true)).toBe('dark')
    expect(storage.data[THEME_STORAGE_KEY]).toBeUndefined()
  })

  it('handles null storage (unavailable) without crashing', () => {
    expect(loadTheme(null, true)).toBe('dark')
    expect(loadTheme(null, false)).toBe('light')
    expect(() => saveTheme(null, 'dark')).not.toThrow()
  })

  it('survives browsers that throw on getItem or setItem', () => {
    const brokenStorage: StorageLike = {
      getItem() {
        throw new Error('SecurityError')
      },
      setItem() {
        throw new Error('SecurityError')
      },
    }
    expect(loadTheme(brokenStorage, true)).toBe('dark')
    expect(loadTheme(brokenStorage, false)).toBe('light')
    expect(() => saveTheme(brokenStorage, 'dark')).not.toThrow()
  })
})
