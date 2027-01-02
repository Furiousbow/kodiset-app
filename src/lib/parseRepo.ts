export interface RepoRef {
  owner: string
  repo: string
}

/**
 * Paths like github.com/topics/react live directly on GitHub — they are not repo owners.
 * Without this list, "https://github.com/topics/react" would parse as owner="topics".
 */
const RESERVED_OWNERS = new Set([
  'about',
  'collections',
  'contact',
  'explore',
  'features',
  'issues',
  'join',
  'login',
  'marketplace',
  'notifications',
  'organizations',
  'pricing',
  'pulls',
  'search',
  'settings',
  'signup',
  'sponsors',
  'topics',
])

// GitHub logins: letters, numbers, and hyphens only; must start and end with a letter or number.
const OWNER_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/
// GitHub repo names may also contain dots and underscores (after ".git" is stripped).
const REPO_PATTERN = /^[A-Za-z0-9._-]+$/

const SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/

/**
 * Turns user input into an absolute URL string for URL parsing:
 * - Explicit scheme (http:, https:, ftp:, javascript:) -> kept as-is so URL can validate/reject it.
 * - Bare "owner/repo" shorthand (first segment has no dot or colon, so it is not a domain) ->
 *   treated as github.com/owner/repo.
 * - Anything else (github.com/..., www.github.com/...) -> prefixed with https://.
 */
function toParsableUrl(trimmed: string): string {
  if (SCHEME_PATTERN.test(trimmed)) return trimmed

  const firstSlash = trimmed.indexOf('/')
  if (firstSlash > 0) {
    const firstSegment = trimmed.slice(0, firstSlash)
    if (!firstSegment.includes('.') && !firstSegment.includes(':')) {
      return `https://github.com/${trimmed}`
    }
  }

  return `https://${trimmed}`
}

/**
 * Parses a GitHub repository URL into { owner, repo }, or returns null when invalid.
 * Accepts: https://github.com/owner/repo, github.com/owner/repo, bare owner/repo shorthand,
 * trailing "/", ".git", and URLs with ?query or #hash.
 * Rejects other hosts, bad schemes, and non-repo paths.
 */
export function parseRepo(input: string): RepoRef | null {
  if (typeof input !== 'string') return null

  const trimmed = input.trim()
  if (!trimmed) return null

  const withScheme = toParsableUrl(trimmed)

  let url: URL
  try {
    url = new URL(withScheme)
  } catch {
    return null
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null

  const host = url.hostname.toLowerCase()
  if (host !== 'github.com' && host !== 'www.github.com') return null

  // Reject embedded credentials like https://user:pass@github.com/...
  if (url.username || url.password) return null

  // Exact "owner/repo" path: extra segments (/issues, /tree/main) or missing repo -> null.
  // Interior empty segments (owner//repo, //owner/repo) are rejected rather than collapsed.
  const cleanPath = url.pathname.replace(/\/+$/, '')
  const parts = cleanPath.split('/') // ['', owner, repo] for a pathname starting with '/'
  if (parts.length !== 3 || parts[0] !== '' || !parts[1] || !parts[2]) return null

  const owner = parts[1]
  const rawRepo = parts[2]
  const repo = rawRepo.replace(/\.git$/i, '')

  if (!owner || !repo) return null
  if (RESERVED_OWNERS.has(owner.toLowerCase())) return null
  if (!OWNER_PATTERN.test(owner)) return null
  if (!REPO_PATTERN.test(repo) || repo === '.' || repo === '..') return null

  return { owner, repo }
}

export function formatRepoName(ref: RepoRef): string {
  return `${ref.owner}/${ref.repo}`
}

export function repoToUrl(ref: RepoRef): string {
  return `https://github.com/${ref.owner}/${ref.repo}`
}
