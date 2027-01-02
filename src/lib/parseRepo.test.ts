import { describe, expect, it } from 'vitest'
import { formatRepoName, parseRepo, repoToUrl, type RepoRef } from './parseRepo'

describe('parseRepo — good links', () => {
  const goodCases: Array<[string, RepoRef]> = [
    ['https://github.com/vitejs/vite', { owner: 'vitejs', repo: 'vite' }],
    ['http://github.com/vitejs/vite', { owner: 'vitejs', repo: 'vite' }],
    ['github.com/vitejs/vite', { owner: 'vitejs', repo: 'vite' }],
    ['www.github.com/vitejs/vite', { owner: 'vitejs', repo: 'vite' }],
    ['HTTPS://GITHUB.COM/Vuejs/core', { owner: 'Vuejs', repo: 'core' }],
    ['https://github.com/vitejs/vite/', { owner: 'vitejs', repo: 'vite' }],
    ['https://github.com/vitejs/vite.git', { owner: 'vitejs', repo: 'vite' }],
    ['https://github.com/vitejs/vite.git/', { owner: 'vitejs', repo: 'vite' }],
    ['  https://github.com/pallets/flask \n', { owner: 'pallets', repo: 'flask' }],
    ['https://github.com/pallets/flask?tab=readme-ov-file#readme', { owner: 'pallets', repo: 'flask' }],
    ['rust-lang/rust', { owner: 'rust-lang', repo: 'rust' }],
    ['https://github.com/my-org-2/some.repo_name.js', { owner: 'my-org-2', repo: 'some.repo_name.js' }],
  ]

  it.each(goodCases)('accepts %s', (input, expected) => {
    expect(parseRepo(input)).toEqual(expected)
  })
})

describe('parseRepo — bad links', () => {
  const badCases = [
    '',
    '   ',
    'not a url',
    'https://github.com',
    'https://github.com/',
    'https://github.com/vitejs', // missing repo
    'https://github.com//vite', // empty owner
    'https://github.com/vitejs/', // trailing slash but empty repo
    'https://github.com/owner/.git', // repo would become empty after stripping .git
    'https://github.com/owner/.git/',
    'https://gitlab.com/vitejs/vite', // different host
    'gitlab.com/vitejs/vite', // different host without scheme
    'example.com/repo', // domain without scheme is not owner/repo shorthand
    'evil.com/vitejs/vite', // lookalike domain without scheme
    'foo/bar/baz', // bare shorthand with too many segments
    'localhost:8080/repo', // port-like input is not owner/repo shorthand
    'topics/react', // bare shorthand still blocks reserved GitHub pages
    'https://github.com.evil.com/vitejs/vite', // lookalike domain
    'https://evil.com/?next=https://github.com/vitejs/vite', // github only in query
    'ftp://github.com/vitejs/vite', // unsupported protocol
    'javascript:alert(1)', // dangerous non-http scheme
    'https://user:pass@github.com/vitejs/vite', // embedded credentials
    'https://github.com/vitejs/vite/issues', // subpage, not root repo link
    'https://github.com/vitejs/vite/tree/main',
    'https://github.com/vitejs/vite/issues/123',
    'https://github.com/topics/react', // GitHub reserved page, not an owner
    'https://github.com/settings/profile',
    'https://github.com/marketplace/actions',
    'https://github.com/-hyphen/repo', // owner starting with hyphen
    'https://github.com/hyphen-/repo', // owner ending with hyphen
    'https://github.com/owner%20name/repo', // encoded space in owner
  ]

  it.each(badCases)('rejects %s', (input) => {
    expect(parseRepo(input)).toBeNull()
  })

  it('handles non-string runtime values defensively', () => {
    expect(parseRepo(undefined as unknown as string)).toBeNull()
  })
})

describe('repo formatting helpers', () => {
  const ref: RepoRef = { owner: 'pallets', repo: 'flask' }

  it('formats owner/repo for labels', () => {
    expect(formatRepoName(ref)).toBe('pallets/flask')
  })

  it('builds canonical https URLs that parseRepo round-trips back', () => {
    const url = repoToUrl(ref)
    expect(url).toBe('https://github.com/pallets/flask')
    expect(parseRepo(url)).toEqual(ref)
  })
})
