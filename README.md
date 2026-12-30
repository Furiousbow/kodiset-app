# Kodiset

**Contribute with a plan.** Paste a GitHub repository, take a short level check, get one issue that fits and a plan you understand.

Built by Team Clover. Principle: **code decides facts, AI only writes words.**

## Run locally

```bash
npm install       # install dependencies
npm run dev       # start local dev server (prints a http://localhost:5173 URL)
npm test          # run Vitest tests once and exit
npm run test:watch # re-run tests as you edit
npm run build     # type-check and build static site into dist/
npm run lint      # run oxlint
```

## Folder layout

- `src/components/` — reusable UI pieces (Button, Card, header, etc.)
- `src/pages/` — full screens (Home, Level check, Results, etc.)
- `src/lib/` — pure logic and API helpers, each tested next to itself (`*.test.ts`)

## Deployment

Merging to `main` triggers `.github/workflows/deploy-pages.yml`, which runs tests, builds `dist/`, and publishes to GitHub Pages at <https://furiousbow.github.io/kodiset-app/>.

Pull requests targeting `main` also run tests and the production build (without deploying).

## Keys and secrets

API keys (Gemini, optional GitHub token) are entered by the user in the browser and kept in `sessionStorage` only — never in source code, `.env` files, or `localStorage`.
