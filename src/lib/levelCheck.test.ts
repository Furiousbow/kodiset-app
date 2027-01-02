import { describe, expect, it } from 'vitest'
import {
  BUG_EXAMPLES,
  BUG_RUBRIC_OPTIONS,
  COLLAB_CODE_OPTIONS,
  COLLAB_TASK_OPTIONS,
  GIT_WORKFLOW_OPTIONS,
  HOURS_OPTIONS,
  INTERESTS,
  LANGUAGES,
  LANGUAGE_TOOL_OPTIONS,
  LANGUAGES_STEP_INDEX,
  MAX_LANGUAGES,
  PULL_REQUEST_OPTIONS,
  PROGRAM_SIZE_OPTIONS,
  QUESTIONS,
  STEPS,
  TOTAL_STEPS,
  canContinue,
  computeLanguageScore,
  computeProfile,
  createEmptyAnswers,
  getBugExample,
  getNextStepIndex,
  getPreviousStepIndex,
  getStepContent,
  isOptionSelected,
  isStepActive,
  languageLevel,
  levelFromScore,
  selectOption,
  setBugNote,
  starterProfile,
  toggleLanguage,
  toggleMultiOption,
  type LevelAnswers,
  type StepDefinition,
} from './levelCheck'

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.freeze(value)
    for (const key of Object.keys(value)) {
      deepFreeze((value as Record<string, unknown>)[key])
    }
  }
  return value
}

function stepOfKind(kind: StepDefinition['kind'], slot?: 0 | 1): StepDefinition {
  const found = STEPS.find((s) => s.kind === kind && s.languageSlot === slot)
  if (!found) throw new Error(`Step not found: ${kind} slot ${slot}`)
  return found
}

describe('questions copied from Level check.md', () => {
  it('lists the exact 11 languages and 6 interests in vault order', () => {
    expect(LANGUAGES).toEqual([
      'Python',
      'JavaScript',
      'TypeScript',
      'C',
      'C++',
      'Java',
      'Go',
      'Rust',
      'PHP',
      'HTML/CSS',
      'SQL',
    ])
    expect(INTERESTS).toEqual(['Web', 'Embedded', 'ML', 'Docs', 'Tooling', 'Other'])
  })

  it('copies Git and teamwork questions and option order (index = points 0..3)', () => {
    expect(GIT_WORKFLOW_OPTIONS).toEqual([
      'Never used Git',
      'Commit and push on my own repos',
      'Branches and merging',
      'Resolved conflicts, rebased, or cherry-picked',
    ])
    expect(PULL_REQUEST_OPTIONS).toEqual([
      'Never',
      'On my own repo',
      "One or two to someone else's project",
      'Several, and I addressed review comments',
    ])
    expect(COLLAB_CODE_OPTIONS).toEqual([
      'Never',
      'Once, a small tweak',
      'Several times (class project, a library)',
      'Regularly, in a team or open source',
    ])
    expect(COLLAB_TASK_OPTIONS).toEqual([
      'Written tests',
      'Written or fixed documentation',
      'Read a bug report and reproduced it',
    ])
    expect(QUESTIONS.slice(0, 4).map((q) => q.question)).toEqual([
      'Which Git workflow have you used?',
      'Pull requests?',
      'Have you changed code you did not write?',
      'Which of these have you done?',
    ])
  })

  it('copies language and time/interests options with 1 point each for all 5 tool items', () => {
    expect(PROGRAM_SIZE_OPTIONS).toEqual([
      'Under 100 lines',
      'One file, 100-500 lines',
      'Multiple files',
      'Multiple modules with libraries or tests',
    ])
    expect(LANGUAGE_TOOL_OPTIONS).toEqual([
      'Classes or objects',
      'Error handling',
      'A package manager',
      'Writing tests',
      'Reading library docs',
    ])
    expect(HOURS_OPTIONS.map((h) => h.label)).toEqual(['Less than 2', '2 to 5', '5 or more'])
    expect(HOURS_OPTIONS.map((h) => h.value)).toEqual(['<2', '2-5', '5+'])
    expect(MAX_LANGUAGES).toBe(2)
  })

  it('has a 0-3 rubric aligned with the Gemma rubric scale', () => {
    expect(BUG_RUBRIC_OPTIONS.map((r) => r.score)).toEqual([3, 2, 1, 0])
  })
})

describe('levelFromScore (Git and collaboration 0-6 table)', () => {
  it.each([
    [0, 1],
    [1, 2],
    [2, 2],
    [3, 3],
    [4, 3],
    [5, 4],
    [6, 5],
  ])('maps %i points to L%i', (points, level) => {
    expect(levelFromScore(points)).toBe(level)
  })

  it('clamps out-of-range or non-finite inputs safely', () => {
    expect(levelFromScore(-5)).toBe(1)
    expect(levelFromScore(7)).toBe(5)
    expect(levelFromScore(100)).toBe(5)
    expect(levelFromScore(Number.NaN)).toBe(1)
  })
})

describe('languageLevel (language 0-10+ table)', () => {
  it.each([
    [0, 1],
    [1, 1],
    [2, 2],
    [3, 2],
    [4, 2],
    [5, 3],
    [6, 3],
    [7, 4],
    [8, 4],
    [9, 5],
    [10, 5],
    [11, 5],
  ])('maps %i points to L%i', (points, level) => {
    expect(languageLevel(points)).toBe(level)
  })

  it('clamps negative or non-finite inputs safely', () => {
    expect(languageLevel(-1)).toBe(1)
    expect(languageLevel(Number.NaN)).toBe(1)
  })
})

describe('computeLanguageScore and computeProfile', () => {
  it('counts 1 point for EACH of the 5 tool items (not capped at 4)', () => {
    const answers: LevelAnswers = {
      ...createEmptyAnswers(),
      languages: ['Python'],
      programSize: { Python: 3 },
      languageTools: { Python: [...LANGUAGE_TOOL_OPTIONS] },
      bugScore: { Python: 3 },
    }
    expect(computeLanguageScore(answers, 'Python')).toBe(3 + 5 + 3) // 11 -> L5
    expect(computeProfile(answers).languages.Python).toBe(5)
  })

  it('allows 0 tools and 0 bug score to contribute 0 points (no minimum inflation)', () => {
    const answers: LevelAnswers = {
      ...createEmptyAnswers(),
      languages: ['Go'],
      programSize: { Go: 0 },
      languageTools: { Go: [] },
      bugScore: { Go: 0 },
    }
    expect(computeLanguageScore(answers, 'Go')).toBe(0)
    expect(computeProfile(answers).languages.Go).toBe(1)
  })

  it('ignores duplicate or made-up checklist strings when counting points', () => {
    const answers: LevelAnswers = {
      ...createEmptyAnswers(),
      collabTasks: ['Written tests', 'Written tests', 'Made-up task'],
      languages: ['Python'],
      programSize: { Python: 1 },
      languageTools: { Python: ['Error handling', 'Error handling', 'Unknown tool'] },
      bugScore: { Python: 1 },
    }
    // size 1 + 1 valid tool + bug 1 = 3 points -> L2
    expect(computeLanguageScore(answers, 'Python')).toBe(3)
    // git 0, collab 0 + 1 valid task = 1 point -> L2
    const profile = computeProfile(answers)
    expect(profile.git).toBe(1)
    expect(profile.collab).toBe(2)
  })

  it('computes Git and Collaboration levels from Q1+Q2 and Q3+count(Q4)', () => {
    const answers: LevelAnswers = {
      ...createEmptyAnswers(),
      gitWorkflow: 3, // 3
      pullRequests: 2, // +2 = 5 -> L4
      collabCode: 2, // 2
      collabTasks: ['Written tests'], // 1 valid task -> 2 + 1 = 3 -> L3
    }
    const profile = computeProfile(answers)
    expect(profile.git).toBe(4)
    expect(profile.collab).toBe(3)

    const maxed = computeProfile({
      ...answers,
      gitWorkflow: 3,
      pullRequests: 3, // 6 -> L5
      collabCode: 3,
      collabTasks: [...COLLAB_TASK_OPTIONS], // 6 -> L5
    })
    expect(maxed.git).toBe(5)
    expect(maxed.collab).toBe(5)
  })

  it('only scores chosen languages (up to 2) and maps hours, interests, and knowledge', () => {
    const answers: LevelAnswers = {
      ...createEmptyAnswers(),
      gitWorkflow: 1,
      pullRequests: 1,
      collabCode: 1,
      collabTasks: ['Written tests'],
      languages: ['Rust', 'Python'],
      programSize: { Rust: 3, Python: 0, Go: 3 }, // Go not chosen -> must not appear
      languageTools: { Rust: ['Error handling'], Python: [] },
      bugScore: { Rust: 3, Python: 0, Go: 3 },
      hours: '<2',
      interests: ['ML', 'Web', 'Web'],
    }
    const profile = computeProfile(answers)
    expect(profile.languages).toEqual({
      Rust: 4, // 3 + 1 + 3 = 7 -> L4
      Python: 1, // 0 + 0 + 0 = 0 -> L1
    })
    expect(profile.hours).toBe('<2')
    expect(profile.interests).toEqual(['Web', 'ML']) // canonical order, deduped
    expect(profile.knowledge).toEqual(['Written tests', 'Rust: Error handling'])
  })

  it('maps all three hours options and defaults safely', () => {
    for (const h of ['<2', '2-5', '5+'] as const) {
      expect(computeProfile({ ...createEmptyAnswers(), hours: h }).hours).toBe(h)
    }
    expect(computeProfile(createEmptyAnswers()).hours).toBe('2-5')
  })
})

describe('starterProfile and Skip language requirement', () => {
  it('builds a starter profile for the chosen languages at L1', () => {
    const p = starterProfile(['Rust'])
    expect(p).toEqual({
      git: 1,
      collab: 1,
      languages: { Rust: 1 },
      knowledge: [],
      hours: '2-5',
      interests: [],
    })
  })

  it('caps at 2 valid unique languages and drops unknown names', () => {
    expect(Object.keys(starterProfile(['Go', 'Go', 'NotALanguage', 'C++', 'Python']).languages)).toEqual([
      'Go',
      'C++',
    ])
  })

  it('REFUSES to build a language-less profile from skip (invariant)', () => {
    expect(() => starterProfile([])).toThrow(/at least one language/i)
    expect(() => starterProfile(['NotALanguage'])).toThrow()
  })
})

describe('pure answer state transitions (immutability under deep-freeze)', () => {
  it('toggleLanguage adds, removes, enforces max 2 without mutating, and flags limit', () => {
    const empty = deepFreeze<string[]>([])
    const one = toggleLanguage(empty, 'Python')
    expect(one).toEqual({ next: ['Python'], limitReached: false })
    expect(empty).toEqual([])

    const two = toggleLanguage(one.next, 'Go')
    expect(two).toEqual({ next: ['Python', 'Go'], limitReached: false })

    const three = toggleLanguage(two.next, 'Rust')
    expect(three.limitReached).toBe(true)
    expect(three.next).toEqual(['Python', 'Go'])

    const removed = toggleLanguage(two.next, 'Python')
    expect(removed).toEqual({ next: ['Go'], limitReached: false })

    expect(toggleLanguage(['Python'], 'FakeLang')).toEqual({ next: ['Python'], limitReached: false })
  })

  it('toggleMultiOption toggles membership without mutating input', () => {
    const start = deepFreeze(['Written tests'])
    const added = toggleMultiOption(start, 'Error handling')
    expect(added).toEqual(['Written tests', 'Error handling'])
    expect(toggleMultiOption(added, 'Written tests')).toEqual(['Error handling'])
    expect(start).toEqual(['Written tests'])
  })

  it('selectOption returns fresh objects for all question kinds and never mutates frozen input', () => {
    const base = deepFreeze({
      ...createEmptyAnswers(),
      languages: ['Python', 'Go'],
    })

    const s1 = selectOption(base, stepOfKind('gitWorkflow'), GIT_WORKFLOW_OPTIONS[2], 2)
    expect(s1).not.toBe(base)
    expect(s1.gitWorkflow).toBe(2)
    expect(isOptionSelected(stepOfKind('gitWorkflow'), '', 2, s1)).toBe(true)

    const s2 = selectOption(s1, stepOfKind('pullRequests'), PULL_REQUEST_OPTIONS[1], 1)
    expect(s2.pullRequests).toBe(1)

    const s3 = selectOption(s2, stepOfKind('collabCode'), COLLAB_CODE_OPTIONS[0], 0)
    expect(s3.collabCode).toBe(0)

    const s4 = selectOption(s3, stepOfKind('collabTasks'), 'Written tests', 0)
    expect(s4.collabTasks).toEqual(['Written tests'])

    const s5 = selectOption(s4, stepOfKind('programSize', 0), PROGRAM_SIZE_OPTIONS[2], 2)
    expect(s5.programSize).toEqual({ Python: 2 })
    expect(base.programSize).toEqual({}) // frozen base untouched

    const s6 = selectOption(s5, stepOfKind('programSize', 1), PROGRAM_SIZE_OPTIONS[0], 0)
    expect(s6.programSize).toEqual({ Python: 2, Go: 0 }) // keyed by language, not slot order

    const s7 = selectOption(
      s6,
      stepOfKind('languageTools', 1),
      LANGUAGE_TOOL_OPTIONS[1],
      1,
    )
    expect(s7.languageTools).toEqual({ Go: ['Error handling'] })

    const s8 = selectOption(s7, stepOfKind('bug', 0), BUG_RUBRIC_OPTIONS[0].label, 0)
    expect(s8.bugScore).toEqual({ Python: 3 }) // first rubric card = 3 points

    const s9 = selectOption(s8, stepOfKind('bug', 0), BUG_RUBRIC_OPTIONS[3].label, 3)
    expect(s9.bugScore).toEqual({ Python: 0 }) // last rubric card = 0 points

    const s10 = selectOption(s9, stepOfKind('hours'), HOURS_OPTIONS[2].label, 2)
    expect(s10.hours).toBe('5+')

    const s11 = selectOption(s10, stepOfKind('interests'), 'Docs', 3)
    expect(s11.interests).toEqual(['Docs'])

    const withNote = setBugNote(s11, 'Python', 'Empty list crashes len(nums)')
    expect(withNote.bugNote.Python).toBe('Empty list crashes len(nums)')
    expect(s11.bugNote).toEqual({}) // unchanged previous state
    expect(setBugNote(s11, 'NotALang', 'x')).toBe(s11)
  })

  it('ignores out-of-range option indices instead of writing corrupt state', () => {
    const base = createEmptyAnswers()
    expect(selectOption(base, stepOfKind('gitWorkflow'), '', -1)).toBe(base)
    expect(selectOption(base, stepOfKind('gitWorkflow'), '', 99)).toBe(base)
    expect(selectOption(base, stepOfKind('gitWorkflow'), '', Number.NaN)).toBe(base)
    expect(selectOption(base, stepOfKind('hours'), '', 5)).toBe(base)
  })
})

describe('steady fixed 13-step flow and navigation', () => {
  it('always has exactly 13 steps in fixed order regardless of language count', () => {
    expect(TOTAL_STEPS).toBe(13)
    expect(STEPS.length).toBe(13)
    expect(STEPS.map((s) => s.index)).toEqual(Array.from({ length: 13 }, (_, i) => i))
    expect(LANGUAGES_STEP_INDEX).toBe(4)
    expect(STEPS.map((s) => s.kind)).toEqual([
      'gitWorkflow',
      'pullRequests',
      'collabCode',
      'collabTasks',
      'languages',
      'programSize',
      'languageTools',
      'bug',
      'programSize',
      'languageTools',
      'bug',
      'hours',
      'interests',
    ])
  })

  it('marks language slots active only when that language slot is chosen', () => {
    for (const i of [0, 1, 2, 3, 4, 11, 12]) {
      for (const count of [0, 1, 2]) expect(isStepActive(i, count)).toBe(true)
    }
    for (const i of [5, 6, 7]) {
      expect(isStepActive(i, 0)).toBe(false)
      expect(isStepActive(i, 1)).toBe(true)
      expect(isStepActive(i, 2)).toBe(true)
    }
    for (const i of [8, 9, 10]) {
      expect(isStepActive(i, 0)).toBe(false)
      expect(isStepActive(i, 1)).toBe(false)
      expect(isStepActive(i, 2)).toBe(true)
    }
  })

  it('walks forward and back with 1 language, skipping slot-2 indices without changing total', () => {
    const forward: number[] = []
    let current: number | null = 0
    while (current !== null) {
      forward.push(current)
      current = getNextStepIndex(current, 1)
    }
    expect(forward).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 11, 12])

    const back: number[] = []
    let prev: number | null = 12
    while (prev !== null) {
      back.push(prev)
      prev = getPreviousStepIndex(prev, 1)
    }
    expect(back).toEqual([12, 11, 7, 6, 5, 4, 3, 2, 1, 0])
  })

  it('walks all 13 slots with 2 languages and never loops infinitely for any language count', () => {
    for (const count of [0, 1, 2]) {
      for (let start = 0; start < TOTAL_STEPS; start++) {
        const forward = new Set<number>()
        let cursor: number | null = start
        while (cursor !== null) {
          expect(forward.has(cursor)).toBe(false) // no cycle
          forward.add(cursor)
          cursor = getNextStepIndex(cursor, count)
        }
      }
    }
    expect(getNextStepIndex(7, 2)).toBe(8)
    expect(getPreviousStepIndex(11, 2)).toBe(10)
    expect(getPreviousStepIndex(0, 1)).toBe(null)
    expect(getNextStepIndex(12, 1)).toBe(null)
  })
})

describe('canContinue rules', () => {
  it('requires selections for single-choice questions and 1..2 languages', () => {
    const empty = createEmptyAnswers()
    for (const kind of ['gitWorkflow', 'pullRequests', 'collabCode', 'hours'] as const) {
      expect(canContinue(stepOfKind(kind), empty)).toBe(false)
    }

    expect(canContinue(stepOfKind('languages'), empty)).toBe(false)
    expect(canContinue(stepOfKind('languages'), { ...empty, languages: ['Python'] })).toBe(true)
    expect(canContinue(stepOfKind('languages'), { ...empty, languages: ['Python', 'Go'] })).toBe(true)
    expect(
      canContinue(stepOfKind('languages'), { ...empty, languages: ['Python', 'Go', 'Rust'] }),
    ).toBe(false)
    expect(canContinue(stepOfKind('languages'), { ...empty, languages: ['FakeLang'] })).toBe(false)
  })

  it('allows 0 selected on checklists and interests so beginners never over-claim', () => {
    const empty = createEmptyAnswers()
    expect(canContinue(stepOfKind('collabTasks'), empty)).toBe(true)
    expect(canContinue(stepOfKind('languageTools', 0), { ...empty, languages: ['Go'] })).toBe(true)
    expect(canContinue(stepOfKind('interests'), empty)).toBe(true)
  })

  it('treats bug score 0 as valid once explicitly chosen, and blocks unchosen bug score', () => {
    const step = stepOfKind('bug', 0)
    const base = { ...createEmptyAnswers(), languages: ['Python'] }
    expect(canContinue(step, base)).toBe(false)
    expect(canContinue(step, { ...base, bugScore: { Python: 0 } })).toBe(true)
    expect(canContinue(step, { ...base, bugScore: { Python: 3 } })).toBe(true)
    expect(canContinue(step, { ...base, bugScore: { Python: 4 } })).toBe(false)
  })
})

describe('getStepContent and bug snippets', () => {
  it('interpolates the active language into per-language questions and group labels', () => {
    const answers = { ...createEmptyAnswers(), languages: ['C++', 'HTML/CSS'] }
    const size = getStepContent(stepOfKind('programSize', 0), answers)
    expect(size.question).toBe('Largest program you have written in C++?')
    expect(size.language).toBe('C++')
    expect(size.hint.length).toBeGreaterThan(0)

    const tools2 = getStepContent(stepOfKind('languageTools', 1), answers)
    expect(tools2.question).toBe('Which have you used in HTML/CSS?')
    expect(tools2.language).toBe('HTML/CSS')

    const bug = getStepContent(stepOfKind('bug', 1), answers)
    expect(bug.question).toContain('HTML/CSS')
    expect(bug.code).toContain('calc(')
  })

  it('has a specific, non-Python-fallback snippet for all 11 languages including HTML/CSS and SQL', () => {
    expect(Object.keys(BUG_EXAMPLES).sort()).toEqual([...LANGUAGES].sort())
    expect(getBugExample('HTML/CSS').code).toContain('--count')
    expect(getBugExample('HTML/CSS').code).not.toContain('def average')
    expect(getBugExample('SQL').code).toContain('COUNT(*)')
    expect(getBugExample('SQL').code).not.toContain('def average')
    expect(getBugExample('Go').code).toContain('func average')
    expect(getBugExample('Rust').code).toContain('fn average')
    expect(getBugExample('PHP').code).toContain('$nums')
    expect(getBugExample('C++').code).toContain('std::vector')
    expect(getBugExample('Java').code).toContain('int[] nums')
    expect(getBugExample('C').code).toContain('int length')
    for (const lang of LANGUAGES) {
      expect(BUG_EXAMPLES[lang].guide.length).toBeGreaterThan(40)
    }
  })
})
