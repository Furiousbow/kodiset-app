import { GitBranch, Moon, Settings2, Sun } from 'lucide-react'
import type { Theme } from '../lib/theme'
import { Button } from './Button'
import './Header.css'

interface HeaderProps {
  theme: Theme
  onToggleTheme: () => void
  onOpenSettings: () => void
  onGoHome?: () => void
}

export function Header({ theme, onToggleTheme, onOpenSettings, onGoHome }: HeaderProps) {
  const toggleLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          href={import.meta.env.BASE_URL}
          className="brand"
          aria-label="Kodiset home"
          onClick={(event) => {
            if (onGoHome) {
              event.preventDefault()
              onGoHome()
            }
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            <GitBranch size={20} />
          </span>
          <span className="brand-name">Kodiset</span>
        </a>

        <div className="header-actions">
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleTheme}
            aria-label={toggleLabel}
            title={toggleLabel}
          >
            {theme === 'dark' ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </Button>

          <Button variant="outline" size="sm" onClick={onOpenSettings}>
            <Settings2 size={16} aria-hidden="true" />
            <span>Settings</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
