export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'kodiset-theme'

/**
 * Only the two methods of localStorage we need.
 * Accepting this small interface lets tests pass a fake in-memory storage.
 */
export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

/** Returns 'light' or 'dark'; anything else (garbage, null) returns null. */
export function parseStoredTheme(value: string | null): Theme | null {
  return value === 'light' || value === 'dark' ? value : null
}

/** Saved choice wins; otherwise follow the device's dark-mode setting. */
export function resolveInitialTheme(storedValue: string | null, prefersDark: boolean): Theme {
  return parseStoredTheme(storedValue) ?? (prefersDark ? 'dark' : 'light')
}

export function nextTheme(current: Theme): Theme {
  return current === 'dark' ? 'light' : 'dark'
}

/** Read localStorage safely — some browsers throw when storage is disabled. */
export function getBrowserStorage(): StorageLike | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function loadTheme(storage: StorageLike | null, prefersDark: boolean): Theme {
  try {
    const stored = storage ? storage.getItem(THEME_STORAGE_KEY) : null
    return resolveInitialTheme(stored, prefersDark)
  } catch {
    return prefersDark ? 'dark' : 'light'
  }
}

/** Never throws: if storage is blocked, the theme still changes for this visit. */
export function saveTheme(storage: StorageLike | null, theme: Theme): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore quota/security errors — remembering is best-effort.
  }
}

/** Browser entry point used by App: checks localStorage first, then OS setting. */
export function getInitialBrowserTheme(): Theme {
  const prefersDark =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  return loadTheme(getBrowserStorage(), prefersDark)
}
