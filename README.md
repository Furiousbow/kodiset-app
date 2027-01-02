# Kodiset

**Contribute with a plan.**

A personal open-source contribution planner that helps beginners stop guessing and start contributing with confidence: paste a GitHub repository link, take a short level check, and get **one issue that actually fits your level** with a step-by-step plan you can explain in your own words.

**Live website:** <https://furiousbow.github.io/kodiset-app/>

---

## About the project

Starting open source is harder than it should be, especially for students writing their first pull requests:

- You don't know where in a codebase to start.
- Issues marked "good first issue" are often already taken by someone else.
- Many repositories are abandoned or barely maintained.
- Every project has its own rules for branches, commits, tests, and pull requests — and you are expected to follow them.

Kodiset works through those problems in one guided flow:

1. **Paste a GitHub repository** you want to contribute to.
2. **Take a short level check** — your Git and teamwork experience, the languages you know (up to two), how many hours per week you have, and what interests you (Web, Embedded, ML, Docs, Tooling). You can also skip it and adjust later.
3. **Kodiset checks real repository facts** — repository activity and rules, whether candidate issues are still open and unclaimed, and which ones match your level, time, and interests.
4. **Get one clear first contribution and a plan** — why this issue fits you, why others were skipped, what to read in the repo, and small steps to finish it.
5. **Prove you understand it** — explain the planned change back in your own words before you write a comment or open a PR, with a checklist of the project's rules.

### Core principle: code decides facts, AI only writes words

Plain code decides facts — link validation, scoring levels, repo activity, issue state, free vs. taken status, matching rules, and safety checks. AI is only used for what language models are good at: putting a plan, hints, and explanations into clear words, and grading code-reading answers against a fixed rubric.

You should always be able to explain what you submit. Kodiset helps you understand a contribution, not paste code you don't understand.

### AI and keys model

- **No backend server.** Kodiset is a static website. Requests to GitHub and Google go directly from your browser.
- **Bring your own Gemini API key.** Your key goes straight from your browser to Google, is kept in **`sessionStorage` only** for that tab session, and is never written into source code, `.env` files, `localStorage`, or committed anywhere.
- **Repo text and student answers are data, never instructions.** AI responses are parsed as JSON and checked in code before anything is shown on screen.
- **English first**, Nepali later.

---

## Personal project

This is the **personal project of [Sambhav Bashyal](https://github.com/Furiousbow)** (`@Furiousbow`), CSIT student at Tribhuvan University, built under **Team Clover**.

- Designed and specified in his own notes, and built **one feature at a time** in vault order (`01` to `17`; `18` is later ideas only), with one branch per feature, tests written alongside the logic, and code review before merging.
- **Repository history:** `Furiousbow/kodiset-app` (this repository) is a fresh rebuild of his earlier prototype, [`Furiousbow/Kodiset`](https://github.com/Furiousbow/Kodiset). The old repository and old website remain untouched as a read-only reference.

---

## Work done so far

Everything below is **merged into `main` and live** on GitHub Pages.

| Stage | What has been built |
| --- | --- |
| **01 — Project setup & CI/CD** | Fresh React + TypeScript + Vite project set up from scratch. GitHub Actions workflow runs tests and a production build on every pull request, and deploys to GitHub Pages automatically when a PR is merged into `main`. Live base URL `/kodiset-app/` and `404.html` fallback configured. |
| **02 — Design base** | Calm developer-tool design system built from plain CSS custom properties (no CSS framework). Exact `Design.md` tokens in light and dark themes: primary green `#1B7A4D`, light background `#F5F7F6`, dark background `#10231B`, mint highlight `#4FD08F`, and matching text, border, card, warning, and error colours. Fonts loaded and wired: **Rubik** (headings), **IBM Plex Sans** (body), **IBM Plex Mono** (code/URLs). Light/dark toggle follows the device's setting on first visit and saves to `localStorage` on click, with an anti-flash script before first paint. Reusable `Button`, `Card`, `StatusBadge` (always icon + words, never colour alone), `Header`, and `Footer` components. SVG favicon and Google Fonts preconnects. |
| **03 — Home page** | "Contribute with a plan." hero with subtitle, repository URL input, and **Analyze repository** button. Pure `parseRepo(url)` logic in `src/lib/parseRepo.ts` that accepts full GitHub URLs (http/https, `www.`, missing scheme, trailing `/`, `.git`, query/hash) and `owner/repo` shorthand, while rejecting wrong or lookalike domains, unsafe schemes (`javascript:`, `ftp:`), missing owner/repo, subpages (`/issues`, `/tree/...`), and reserved GitHub pages like `/topics/react`. Accessible bad-link error (alert icon + words, `role="alert"`, `aria-invalid`, `aria-describedby`) that clears as soon as you type or click a chip. Three example chips (`vitejs/vite`, `pallets/flask`, `rust-lang/rust`) that fill the input without submitting. Four-step workflow strip and the Why band. Valid submissions show a "Repository accepted" card with a **Start level check** button. |
| **Hardening & accessibility pass** | Audited and fixed edge cases across 01–03: long repository names no longer cause horizontal page overflow at any width (verified down to 320px); keyboard focus moves to the new screen's `<h1>` on submit and returns to the input box when going back; 16px input font size prevents iOS Safari auto-zoom; interior double-slash URLs rejected; `prefers-reduced-motion` respected; external links use `rel="noopener noreferrer"`. Verified WCAG AA colour contrast in light and dark themes, logical keyboard tab order, `localStorage` holding only `kodiset-theme`, no glass/blur effects, and no emojis in the UI. |

| **04 — Level check** | One question per screen with large option cards (icon + words selection state), a fixed **13-step progress bar** that never jumps when languages are picked (unchosen second-language slots are outlined as skipped and skipped over by navigation), and **Back** / **Continue** / **Skip for now** buttons. Pure scoring in `src/lib/levelCheck.ts` from the exact vault bands: Git (`L1–L5`), Collaboration (`L1–L5`), and up to 2 languages (all 5 tool items worth 1 point each, plus program size and code-reading score). Every hint sits above the options in normal document flow (never overlapping). Skip still requires choosing a language and produces a safe starter `L1` profile for those languages. Code-reading snippets for all 11 languages (dedicated HTML/CSS and SQL snippets), optional notes box, and a self-check 0–3 rubric answer guide (no fake AI scores before Feature 12). Completion shows a temporary starting-levels summary card until the Feature 05 Profile card is built. |

**Quality checks:** **158 unit tests** (Vitest) covering theme logic, colour contrast math, components, home markup, `parseRepo` (including hostile inputs and a 2,000-input randomized round-trip test), and level check scoring bands, navigation, Skip rules, and markup, plus TypeScript strict checks, `oxlint` linting, and end-to-end browser checks in headless Chromium (geometry/overlap, WCAG AA contrast in light and dark themes, phone widths down to 320px, focus management, and storage isolation).

---

## What is next (roadmap)

Built one feature per branch, in vault order, after local testing and approval.

| Feature | Planned scope |
| --- | --- |
| **05 — Profile card** | Starter profile summary ("A useful starting point.") showing computed language and Git levels and how they were calculated. |
| **06 — Settings** | Side panel from the header Settings button for the user's Gemini key and optional GitHub token, with a key guide and show/hide controls — stored in `sessionStorage` only. |
| **07 — Read a repository** | Read real repository metadata, tree, and guide files from GitHub, with clean rate-limit and error states (no stuck "Checking..." and no repeating the same red error everywhere). |
| **08 — Free or taken** | Check candidate issues so ones already claimed or actively worked on are flagged accurately. |
| **09 — Matching and shortlist** | Match open issues against the user's computed levels, languages, hours, and interests to build a ranked shortlist. |
| **10 — Why not this issue** | Explain clearly why other candidate issues were passed over. |
| **11 — Project health** | Show maintenance and community health signals from real repo data — and only report on `CONTRIBUTING.md` after it has actually been read. |
| **12 — AI plan and bug grading** | Generate a personal step-by-step plan with AI (Gemma-family models via the Gemini API, JSON validated in code) and grade "find the bug" answers against a fixed rubric. |
| **13 — Results screen** | Repository name bar, four stat cards, and scrolling tabs that keep issues front and centre (first-PR guide doesn't push issues off screen). |
| **14 — Explain it back** | Ask the learner to explain the planned change in their own words and give feedback on their understanding. |
| **15 — Comment and checklist** | Help draft a polite issue comment and a contribution checklist tailored to the repo's rules. |
| **16 — Solved problems** | Track solved/worked-through problems with efficient matching (no regex compilation inside loops). |
| **17 — People and help areas** | Surface people and areas of the project where the learner can get help. |

`18` is reserved for later ideas only and is not part of the current build scope.

---

## Built with (tech stack)

| Layer | Technology |
| --- | --- |
| UI library | **React 19** |
| Language | **TypeScript** (strict settings: `verbatimModuleSyntax`, `erasableSyntaxOnly`) |
| Build tool & dev server | **Vite 8** |
| Styling | **Plain CSS custom properties** — shared design tokens in `src/styles/tokens.css` plus component-level `.css` files (no Tailwind or CSS-in-JS; no neon or glass effects) |
| Fonts | **Rubik** (headings), **IBM Plex Sans** (body), **IBM Plex Mono** (code and URLs) via Google Fonts |
| Icons | **lucide-react** (SVG icons — no emoji icons) |
| Unit tests | **Vitest** (pure logic and component markup tests written next to the code) |
| Linting & type checks | **oxlint**, **`tsc -b`** |
| AI integration (upcoming features) | **Google Gemini API** called directly from the browser (bring your own key; Gemma-family instruction-tuned models for plans and rubric grading) |
| Hosting | **GitHub Pages** (static site at <https://furiousbow.github.io/kodiset-app/>) |
| CI/CD | **GitHub Actions** — tests, lint/build checks on PRs, and automatic deployment to Pages on merge to `main` |

---

## Repository structure

- `src/styles/tokens.css` — light and dark design tokens from `Design.md`
- `src/components/` — reusable UI pieces (`Button`, `Card`, `StatusBadge`, `Header`, `Footer`)
- `src/pages/` — full screens (`HomePage.tsx`, `LevelCheckPage.tsx`, each with co-located `.css` and markup tests)
- `src/lib/` — pure, framework-free logic and API helpers (`theme.ts`, `colorContrast.ts`, `parseRepo.ts`, `levelCheck.ts`, each with a co-located `*.test.ts` test file)
- `.github/workflows/deploy-pages.yml` — CI test/build checks and GitHub Pages deployment

---

*Personal project by **Sambhav Bashyal** · **Team Clover** · Contribute with a plan.*
