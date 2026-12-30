import { describe, expect, it } from 'vitest'

// Smoke test: proves Vitest can find and run tests in src/lib.
// Real feature logic in src/lib gets its own *.test.ts file next to it.
describe('project setup', () => {
  it('runs tests with Vitest', () => {
    expect(1 + 1).toBe(2)
  })
})
