/**
 * Level check questions, scoring bands, and step navigation.
 * Questions and bands are copied from Obsidian notes "Level check.md" and "04 Level check.md".
 * Everything here is a pure function: no React, no DOM, no storage, no network.
 */

export type Level = 1 | 2 | 3 | 4 | 5
export type HoursPerWeek = '<2' | '2-5' | '5+'

export interface Profile {
  git: Level
  collab: Level
  /** Keyed by canonical language name from LANGUAGES (e.g. "Python", "HTML/CSS"). */
  languages: Record<string, Level>
  knowledge: string[]
  hours: HoursPerWeek
  interests: string[]
}

/** Short label for each level L1..L5 (index 0 = L1). */
export const LEVEL_LABELS = ['Starting', 'Basic', 'Comfortable', 'Strong', 'Advanced'] as const

export const LANGUAGES = [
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
] as const
export type LanguageName = (typeof LANGUAGES)[number]
export const MAX_LANGUAGES = 2

export const INTERESTS = ['Web', 'Embedded', 'ML', 'Docs', 'Tooling', 'Other'] as const

// --- Options in exact vault order (single-choice option index 0..3 equals points 0..3) ---

export const GIT_WORKFLOW_OPTIONS = [
  'Never used Git',
  'Commit and push on my own repos',
  'Branches and merging',
  'Resolved conflicts, rebased, or cherry-picked',
] as const

export const PULL_REQUEST_OPTIONS = [
  'Never',
  'On my own repo',
  "One or two to someone else's project",
  'Several, and I addressed review comments',
] as const

export const COLLAB_CODE_OPTIONS = [
  'Never',
  'Once, a small tweak',
  'Several times (class project, a library)',
  'Regularly, in a team or open source',
] as const

export const COLLAB_TASK_OPTIONS = [
  'Written tests',
  'Written or fixed documentation',
  'Read a bug report and reproduced it',
] as const

export const PROGRAM_SIZE_OPTIONS = [
  'Under 100 lines',
  'One file, 100-500 lines',
  'Multiple files',
  'Multiple modules with libraries or tests',
] as const

/** Level check.md: 1 point each for each of these 5 items (0..5 points). */
export const LANGUAGE_TOOL_OPTIONS = [
  'Classes or objects',
  'Error handling',
  'A package manager',
  'Writing tests',
  'Reading library docs',
] as const

export const HOURS_OPTIONS: readonly { label: string; value: HoursPerWeek }[] = [
  { label: 'Less than 2', value: '<2' },
  { label: '2 to 5', value: '2-5' },
  { label: '5 or more', value: '5+' },
]

export interface RubricOption {
  score: 0 | 1 | 2 | 3
  label: string
}

/** Matches the 0-3 rubric in Gemma.md so AI grading (Feature 12) uses the same scale. */
export const BUG_RUBRIC_OPTIONS: readonly RubricOption[] = [
  { score: 3, label: 'I found the empty-input division by zero and gave a reasonable fix' },
  { score: 2, label: 'I found the empty-input division by zero, but my fix was vague or missing' },
  { score: 1, label: 'I only mentioned edge cases generally, or was partly wrong' },
  { score: 0, label: 'I missed it, was wrong, or thought there was no bug' },
]

// --- Questions copied from "Level check.md" ---

export type StepKind =
  | 'gitWorkflow'
  | 'pullRequests'
  | 'collabCode'
  | 'collabTasks'
  | 'languages'
  | 'programSize'
  | 'languageTools'
  | 'bug'
  | 'hours'
  | 'interests'

export interface QuestionTemplate {
  kind: StepKind
  group: string
  question: string
  options: readonly string[]
  multi: boolean
  hint: string
}

export const QUESTIONS: readonly QuestionTemplate[] = [
  {
    kind: 'gitWorkflow',
    group: 'Git and teamwork',
    question: 'Which Git workflow have you used?',
    options: GIT_WORKFLOW_OPTIONS,
    multi: false,
    hint: 'Choose the highest level you have done yourself.',
  },
  {
    kind: 'pullRequests',
    group: 'Git and teamwork',
    question: 'Pull requests?',
    options: PULL_REQUEST_OPTIONS,
    multi: false,
    hint: 'Choose what best describes your pull request experience so far.',
  },
  {
    kind: 'collabCode',
    group: 'Git and teamwork',
    question: 'Have you changed code you did not write?',
    options: COLLAB_CODE_OPTIONS,
    multi: false,
    hint: 'Count school or team projects as well as open source.',
  },
  {
    kind: 'collabTasks',
    group: 'Git and teamwork',
    question: 'Which of these have you done?',
    options: COLLAB_TASK_OPTIONS,
    multi: true,
    hint: 'Select all that apply (1 point each), or press Continue if none apply.',
  },
  {
    kind: 'languages',
    group: 'Your languages',
    question: 'Which languages do you want to contribute in?',
    options: LANGUAGES,
    multi: true,
    hint: 'Pick 1 or 2. We will ask three short questions for each one.',
  },
  {
    kind: 'programSize',
    group: 'Your languages',
    question: 'Largest program?',
    options: PROGRAM_SIZE_OPTIONS,
    multi: false,
    hint: 'A rough estimate is fine — think of your biggest program in this language.',
  },
  {
    kind: 'languageTools',
    group: 'Your languages',
    question: 'Which have you used?',
    options: LANGUAGE_TOOL_OPTIONS,
    multi: true,
    hint: 'Select all that apply (1 point each), or press Continue if none apply.',
  },
  {
    kind: 'bug',
    group: 'Your languages',
    question: 'What is wrong with this code, and how would you fix it?',
    options: BUG_RUBRIC_OPTIONS.map((r) => r.label),
    multi: false,
    hint: 'Work it out first, then open the answer guide to score your understanding.',
  },
  {
    kind: 'hours',
    group: 'Your time and interests',
    question: 'Hours per week you can spend?',
    options: HOURS_OPTIONS.map((h) => h.label),
    multi: false,
    hint: 'This helps size the first issue suggestion, not assess your skill.',
  },
  {
    kind: 'interests',
    group: 'Your time and interests',
    question: 'What areas interest you?',
    options: INTERESTS,
    multi: true,
    hint: 'Select any that apply, or press Continue to match by level and language only.',
  },
]

function questionByKind(kind: StepKind): QuestionTemplate {
  const found = QUESTIONS.find((q) => q.kind === kind)
  if (!found) throw new Error(`Unknown level check question kind: ${kind}`)
  return found
}

// --- Find-the-bug snippets (own snippet per language; HTML/CSS and SQL have their own kind) ---

export interface BugExample {
  code: string
  guide: string
}

export const PYTHON_BUG = `def average(nums):
    total = 0
    for n in nums:
        total += n
    return total / len(nums)`

export const BUG_EXAMPLES: Record<string, BugExample> = {
  Python: {
    code: PYTHON_BUG,
    guide:
      'When nums is empty, len(nums) is 0 and total is 0, so Python raises ZeroDivisionError. Check for an empty list first (for example, return 0, None, or raise ValueError) before dividing.',
  },
  JavaScript: {
    code: `function average(nums) {
  let total = 0;
  for (const n of nums) total += n;
  return total / nums.length;
}`,
    guide:
      'When nums is empty, nums.length is 0 and total is 0. In JavaScript 0 / 0 is NaN, so average([]) silently returns NaN instead of a useful number. Handle nums.length === 0 first (return 0, null, or throw an error).',
  },
  TypeScript: {
    code: `function average(nums: number[]): number {
  let total = 0;
  for (const n of nums) total += n;
  return total / nums.length;
}`,
    guide:
      'TypeScript types do not stop an empty array at runtime. When nums.length is 0, total / nums.length evaluates 0 / 0, which is NaN (still typed as number). Guard nums.length === 0 before dividing.',
  },
  C: {
    code: `double average(const int nums[], int length) {
    int total = 0;
    for (int i = 0; i < length; i++) total += nums[i];
    return total / length;
}`,
    guide:
      'When length is 0, total / length is integer division by zero, which is undefined behaviour and usually crashes the program. Guard length <= 0 before dividing (and cast to double so non-empty averages do not truncate).',
  },
  'C++': {
    code: `double average(const std::vector<int>& v) {
    int total = 0;
    for (int n : v) total += n;
    return total / v.size();
}`,
    guide:
      'When v is empty, v.size() is 0, so total / v.size() divides by zero (undefined behaviour, usually a crash). Check v.empty() first and return 0.0 or throw an exception.',
  },
  Java: {
    code: `double average(int[] nums) {
    int total = 0;
    for (int n : nums) total += n;
    return total / nums.length;
}`,
    guide:
      'When nums is empty, nums.length is 0 and total / nums.length is integer division by zero, which throws ArithmeticException. Check nums.length == 0 first and return 0.0 (or throw a clear IllegalArgumentException).',
  },
  Go: {
    code: `func average(nums []int) float64 {
    total := 0
    for _, n := range nums {
        total += n
    }
    return float64(total) / float64(len(nums))
}`,
    guide:
      'When nums is empty, float64(len(nums)) is 0.0. In Go, floating-point 0.0 / 0.0 does not panic — it returns NaN, which quietly corrupts later calculations. Check len(nums) == 0 before dividing.',
  },
  Rust: {
    code: `fn average(nums: &[i32]) -> f64 {
    let total: i32 = nums.iter().sum();
    (total / nums.len() as i32) as f64
}`,
    guide:
      'When nums is empty, nums.len() is 0 and integer division by zero panics in Rust. Return early when nums.is_empty() (for example 0.0, or use Option<f64>) before dividing.',
  },
  PHP: {
    code: `function average(array $nums): float {
    $total = 0;
    foreach ($nums as $n) $total += $n;
    return $total / count($nums);
}`,
    guide:
      'When $nums is empty, count($nums) is 0. In PHP 8+, dividing by zero throws DivisionByZeroError. Check count($nums) === 0 first and return 0.0 or throw a clear exception.',
  },
  'HTML/CSS': {
    code: `<!-- Item share of the row when no items matched -->
<ul class="results" style="--count: 0"></ul>
<style>
  .results {
    width: calc(100% / var(--count));
  }
</style>`,
    guide:
      'When the list has 0 items, --count is 0, so calc(100% / var(--count)) divides by zero and the browser treats the width declaration as invalid. Guard the divisor (such as max(var(--count), 1)) or skip the calculated width when empty.',
  },
  SQL: {
    code: `SELECT SUM(score) / COUNT(*) AS average_score
FROM submissions
WHERE course_id = 12;`,
    guide:
      'When no rows match course_id = 12, COUNT(*) is 0 and SUM(score) is NULL. Databases such as PostgreSQL raise a division-by-zero error. Divide by NULLIF(COUNT(*), 0) so the result becomes NULL instead of failing, or handle zero count in a CASE expression.',
  },
}

export function getBugExample(language: string): BugExample {
  return BUG_EXAMPLES[language] ?? BUG_EXAMPLES.Python
}

// --- Fixed 13-slot step sequence (steady total — never rebuilds from chosen.length) ---

export interface StepDefinition {
  index: number
  kind: StepKind
  group: string
  multi: boolean
  /** Present only on per-language steps: 0 for first chosen language, 1 for second. */
  languageSlot?: 0 | 1
}

/**
 * Fixed slot map: 4 Git + 1 language picker + 3 for language slot 1 + 3 for language slot 2
 * + hours + interests = 13. Denominator never changes. Unpicked language-2 slots are inactive
 * and skipped during navigation (shown as hollow skipped segments on the progress bar).
 */
export const STEPS: readonly StepDefinition[] = (() => {
  const definitions: StepDefinition[] = []
  const push = (kind: StepKind, languageSlot?: 0 | 1) => {
    const template = questionByKind(kind)
    definitions.push({
      index: definitions.length,
      kind,
      group: template.group,
      multi: template.multi,
      ...(languageSlot !== undefined ? { languageSlot } : {}),
    })
  }

  push('gitWorkflow')
  push('pullRequests')
  push('collabCode')
  push('collabTasks')
  push('languages')
  for (const slot of [0, 1] as const) {
    push('programSize', slot)
    push('languageTools', slot)
    push('bug', slot)
  }
  push('hours')
  push('interests')
  return definitions
})()

export const TOTAL_STEPS = STEPS.length // 13
export const LANGUAGES_STEP_INDEX = STEPS.findIndex((s) => s.kind === 'languages') // 4

// --- Answers model and pure state transitions ---

export interface LevelAnswers {
  gitWorkflow?: number
  pullRequests?: number
  collabCode?: number
  collabTasks: string[]
  languages: string[]
  programSize: Record<string, number>
  languageTools: Record<string, string[]>
  /** Explicit 0..3 self-check score per language; undefined until the user chooses a rubric card. */
  bugScore: Record<string, number>
  /** Optional free-text note the learner writes before opening the answer guide. */
  bugNote: Record<string, string>
  hours?: HoursPerWeek
  interests: string[]
}

export function createEmptyAnswers(): LevelAnswers {
  return {
    collabTasks: [],
    languages: [],
    programSize: {},
    languageTools: {},
    bugScore: {},
    bugNote: {},
    interests: [],
  }
}

function includesString(list: readonly string[], value: string): boolean {
  return list.some((item) => item === value)
}

function isLanguage(value: string): value is LanguageName {
  return includesString(LANGUAGES, value)
}

function uniqueValidLanguages(languages: readonly string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const lang of languages) {
    if (isLanguage(lang) && !seen.has(lang)) {
      seen.add(lang)
      out.push(lang)
      if (out.length === MAX_LANGUAGES) break
    }
  }
  return out
}

export function toggleLanguage(
  chosen: readonly string[],
  language: string,
): { next: string[]; limitReached: boolean } {
  const current = uniqueValidLanguages(chosen)
  if (!isLanguage(language)) return { next: current, limitReached: false }
  if (current.includes(language)) {
    return { next: current.filter((l) => l !== language), limitReached: false }
  }
  if (current.length >= MAX_LANGUAGES) {
    return { next: current, limitReached: true }
  }
  return { next: [...current, language], limitReached: false }
}

export function toggleMultiOption(selected: readonly string[], option: string): string[] {
  return selected.includes(option)
    ? selected.filter((item) => item !== option)
    : [...selected, option]
}

function isValidOptionIndex(index: number | undefined, length: number): boolean {
  return typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < length
}

function clampInt(value: number | undefined, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

function countValidOptions(selected: readonly string[] | undefined, allowed: readonly string[]): number {
  if (!Array.isArray(selected)) return 0
  return new Set(selected.filter((item) => includesString(allowed, item))).size
}

function resolveSlotLanguage(step: StepDefinition, answers: LevelAnswers): string | undefined {
  if (step.languageSlot === undefined) return undefined
  return answers.languages[step.languageSlot]
}

export interface StepContent {
  kind: StepKind
  group: string
  language?: string
  question: string
  options: readonly string[]
  multi: boolean
  hint: string
  code?: string
}

/** Concrete display content for a step, interpolating the active language name where needed. */
export function getStepContent(step: StepDefinition, answers: LevelAnswers): StepContent {
  const base = questionByKind(step.kind)
  const lang = resolveSlotLanguage(step, answers)

  switch (step.kind) {
    case 'programSize':
      return {
        ...base,
        question: `Largest program you have written in ${lang ?? 'this language'}?`,
        language: lang,
      }
    case 'languageTools':
      return {
        ...base,
        question: `Which have you used in ${lang ?? 'this language'}?`,
        language: lang,
      }
    case 'bug': {
      const safeLang = lang ?? 'Python'
      return {
        ...base,
        question: `What is wrong with this ${safeLang} code, and how would you fix it?`,
        language: lang,
        code: getBugExample(safeLang).code,
      }
    }
    default:
      return { ...base }
  }
}

/** Whether the option at optionIndex/optionLabel is currently selected on this step. */
export function isOptionSelected(
  step: StepDefinition,
  optionLabel: string,
  optionIndex: number,
  answers: LevelAnswers,
): boolean {
  const lang = resolveSlotLanguage(step, answers)
  switch (step.kind) {
    case 'gitWorkflow':
      return answers.gitWorkflow === optionIndex
    case 'pullRequests':
      return answers.pullRequests === optionIndex
    case 'collabCode':
      return answers.collabCode === optionIndex
    case 'collabTasks':
      return answers.collabTasks.includes(optionLabel)
    case 'languages':
      return answers.languages.includes(optionLabel)
    case 'programSize':
      return lang !== undefined && answers.programSize[lang] === optionIndex
    case 'languageTools':
      return lang !== undefined && (answers.languageTools[lang] ?? []).includes(optionLabel)
    case 'bug':
      return (
        lang !== undefined &&
        BUG_RUBRIC_OPTIONS[optionIndex] !== undefined &&
        answers.bugScore[lang] === BUG_RUBRIC_OPTIONS[optionIndex].score
      )
    case 'hours':
      return answers.hours === HOURS_OPTIONS[optionIndex]?.value
    case 'interests':
      return answers.interests.includes(optionLabel)
  }
}

/** Pure answer update: returns a new LevelAnswers (or the same reference if the input is not valid). */
export function selectOption(
  answers: LevelAnswers,
  step: StepDefinition,
  optionLabel: string,
  optionIndex: number,
): LevelAnswers {
  const lang = resolveSlotLanguage(step, answers)

  switch (step.kind) {
    case 'gitWorkflow':
      return isValidOptionIndex(optionIndex, GIT_WORKFLOW_OPTIONS.length)
        ? { ...answers, gitWorkflow: optionIndex }
        : answers
    case 'pullRequests':
      return isValidOptionIndex(optionIndex, PULL_REQUEST_OPTIONS.length)
        ? { ...answers, pullRequests: optionIndex }
        : answers
    case 'collabCode':
      return isValidOptionIndex(optionIndex, COLLAB_CODE_OPTIONS.length)
        ? { ...answers, collabCode: optionIndex }
        : answers
    case 'collabTasks':
      if (!includesString(COLLAB_TASK_OPTIONS, optionLabel)) return answers
      return { ...answers, collabTasks: toggleMultiOption(answers.collabTasks, optionLabel) }
    case 'languages':
      return { ...answers, languages: toggleLanguage(answers.languages, optionLabel).next }
    case 'programSize':
      if (!lang || !isValidOptionIndex(optionIndex, PROGRAM_SIZE_OPTIONS.length)) return answers
      return { ...answers, programSize: { ...answers.programSize, [lang]: optionIndex } }
    case 'languageTools':
      if (!lang || !includesString(LANGUAGE_TOOL_OPTIONS, optionLabel)) return answers
      return {
        ...answers,
        languageTools: {
          ...answers.languageTools,
          [lang]: toggleMultiOption(answers.languageTools[lang] ?? [], optionLabel),
        },
      }
    case 'bug': {
      const rubric = BUG_RUBRIC_OPTIONS[optionIndex]
      if (!lang || !rubric) return answers
      return { ...answers, bugScore: { ...answers.bugScore, [lang]: rubric.score } }
    }
    case 'hours': {
      const option = HOURS_OPTIONS[optionIndex]
      return option ? { ...answers, hours: option.value } : answers
    }
    case 'interests':
      if (!includesString(INTERESTS, optionLabel)) return answers
      return { ...answers, interests: toggleMultiOption(answers.interests, optionLabel) }
  }
}

export function setBugNote(answers: LevelAnswers, language: string, note: string): LevelAnswers {
  if (!isLanguage(language)) return answers
  return { ...answers, bugNote: { ...answers.bugNote, [language]: note } }
}

// --- Step activity, navigation, and Continue rules ---

export function isStepActive(stepIndex: number, languageCount: number): boolean {
  const step = STEPS[stepIndex]
  if (!step) return false
  if (step.languageSlot === undefined) return true
  return languageCount > step.languageSlot
}

/** Next active step index, or null when the flow is finished. Skips unchosen language slots. */
export function getNextStepIndex(currentIndex: number, languageCount: number): number | null {
  for (let i = currentIndex + 1; i < TOTAL_STEPS; i++) {
    if (isStepActive(i, languageCount)) return i
  }
  return null
}

/** Previous active step index, or null when already at the start. */
export function getPreviousStepIndex(currentIndex: number, languageCount: number): number | null {
  for (let i = currentIndex - 1; i >= 0; i--) {
    if (isStepActive(i, languageCount)) return i
  }
  return null
}

/**
 * Continue rules:
 * - Single choice & languages require a real selection; languages requires 1..2 languages.
 * - Multi-select skill checklists (collabTasks, languageTools) and interests allow 0 selected so
 *   beginners are never forced to over-claim experience.
 * - Bug score requires an explicit rubric choice, and score 0 IS a valid choice (never truthiness-checked).
 */
export function canContinue(step: StepDefinition, answers: LevelAnswers): boolean {
  const lang = resolveSlotLanguage(step, answers)
  switch (step.kind) {
    case 'gitWorkflow':
      return isValidOptionIndex(answers.gitWorkflow, GIT_WORKFLOW_OPTIONS.length)
    case 'pullRequests':
      return isValidOptionIndex(answers.pullRequests, PULL_REQUEST_OPTIONS.length)
    case 'collabCode':
      return isValidOptionIndex(answers.collabCode, COLLAB_CODE_OPTIONS.length)
    case 'collabTasks':
      return true
    case 'languages': {
      const valid = uniqueValidLanguages(answers.languages)
      return valid.length >= 1 && valid.length === answers.languages.length && valid.length <= MAX_LANGUAGES
    }
    case 'programSize':
      return lang !== undefined && isValidOptionIndex(answers.programSize[lang], PROGRAM_SIZE_OPTIONS.length)
    case 'languageTools':
      return lang !== undefined
    case 'bug': {
      if (lang === undefined) return false
      const score = answers.bugScore[lang]
      return score === 0 || score === 1 || score === 2 || score === 3
    }
    case 'hours':
      return HOURS_OPTIONS.some((option) => option.value === answers.hours)
    case 'interests':
      return true
  }
}

// --- Scoring functions (pure, from "Level check.md" tables) ---

/**
 * Git and collaboration table (0..6 points):
 * 0 -> L1, 1-2 -> L2, 3-4 -> L3, 5 -> L4, 6 (or more) -> L5.
 */
export function levelFromScore(points: number): Level {
  const p = typeof points === 'number' && Number.isFinite(points) ? points : 0
  if (p <= 0) return 1
  if (p <= 2) return 2
  if (p <= 4) return 3
  if (p <= 5) return 4
  return 5
}

/**
 * Language table (points = programSize 0-3 + tools 0-5 + bug 0-3):
 * 0-1 -> L1, 2-4 -> L2, 5-6 -> L3, 7-8 -> L4, 9-10 (or more, up to 11) -> L5.
 */
export function languageLevel(points: number): Level {
  const p = typeof points === 'number' && Number.isFinite(points) ? points : 0
  if (p <= 1) return 1
  if (p <= 4) return 2
  if (p <= 6) return 3
  if (p <= 8) return 4
  return 5
}

/** Sum of the 5 one-point tool items for a language (0..5). */
export function languageToolPoints(answers: LevelAnswers, language: string): number {
  return countValidOptions(answers.languageTools[language], LANGUAGE_TOOL_OPTIONS)
}

/** programSize (0..3) + languageTools (0..5, 1 each) + bugScore (0..3). */
export function computeLanguageScore(answers: LevelAnswers, language: string): number {
  const size = clampInt(answers.programSize[language], 0, 3)
  const tools = languageToolPoints(answers, language)
  const bug = clampInt(answers.bugScore[language], 0, 3)
  return size + tools + bug
}

function validHours(value: HoursPerWeek | undefined): HoursPerWeek {
  return HOURS_OPTIONS.some((o) => o.value === value) ? (value as HoursPerWeek) : '2-5'
}

/** Compute the full Profile for normal (non-skip) completion. */
export function computeProfile(answers: LevelAnswers): Profile {
  const gitPoints =
    clampInt(answers.gitWorkflow, 0, 3) + clampInt(answers.pullRequests, 0, 3)
  const collabPoints =
    clampInt(answers.collabCode, 0, 3) + countValidOptions(answers.collabTasks, COLLAB_TASK_OPTIONS)

  const chosen = uniqueValidLanguages(answers.languages)
  const languages: Record<string, Level> = {}
  const knowledge: string[] = []

  for (const task of COLLAB_TASK_OPTIONS) {
    if (answers.collabTasks.includes(task)) knowledge.push(task)
  }

  for (const lang of chosen) {
    languages[lang] = languageLevel(computeLanguageScore(answers, lang))
    for (const tool of LANGUAGE_TOOL_OPTIONS) {
      if ((answers.languageTools[lang] ?? []).includes(tool)) {
        knowledge.push(`${lang}: ${tool}`)
      }
    }
  }

  const interests = INTERESTS.filter((interest) => answers.interests.includes(interest))

  return {
    git: levelFromScore(gitPoints),
    collab: levelFromScore(collabPoints),
    languages,
    knowledge,
    hours: validHours(answers.hours),
    interests: [...interests],
  }
}

/**
 * Skip-for-now profile: language is mandatory and never guessed.
 * Everything skipped defaults to a safe starter level (L1, '2-5' hours, no interest filter),
 * which keeps matching conservative (min(L1, L1 + 1) = difficulty 1).
 */
export function starterProfile(languages: readonly string[]): Profile {
  const chosen = uniqueValidLanguages(languages)
  if (chosen.length === 0) {
    throw new Error('Choose at least one language before skipping the rest of the level check.')
  }
  const levels: Record<string, Level> = {}
  for (const lang of chosen) levels[lang] = 1
  return {
    git: 1,
    collab: 1,
    languages: levels,
    knowledge: [],
    hours: '2-5',
    interests: [],
  }
}
