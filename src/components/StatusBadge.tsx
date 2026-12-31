import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import './StatusBadge.css'

export type StatusTone = 'success' | 'warning' | 'danger' | 'neutral'

const defaultIcons: Record<StatusTone, ReactNode> = {
  success: <CheckCircle2 size={14} />,
  warning: <AlertTriangle size={14} />,
  danger: <XCircle size={14} />,
  neutral: <Info size={14} />,
}

interface StatusBadgeProps {
  tone: StatusTone
  label: string
  /** Optional custom icon (e.g. GitPullRequest for "has PR"). */
  icon?: ReactNode
}

/**
 * Design.md rule: "Status always has an icon and words, never colour alone."
 * label is a required string and an icon is always rendered alongside it.
 */
export function StatusBadge({ tone, label, icon }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${tone}`}>
      <span className="status-icon" aria-hidden="true">
        {icon ?? defaultIcons[tone]}
      </span>
      <span>{label}</span>
    </span>
  )
}
