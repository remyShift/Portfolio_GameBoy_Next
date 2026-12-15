# TDD — Test Driven Development

Reference: Kent Beck, *Test-Driven Development by Example*.

## The rule

**Red → Green → Refactor.** In that order. Always.

1. **Red**: write a failing test for the targeted behavior. It must fail for the right reason (no typo, no missing file — a real logic failure).
2. **Green**: write the *minimum* code to make the test pass. No over-engineering, no premature optimization.
3. **Refactor**: clean up while tests stay green. Remove duplication, rename, simplify.

One commit per cycle is ideal; at minimum Red + Green together, then Refactor separately.

**TDD is not "write the tests first".** It is a way to design: one small test, the least code that passes, then a refactoring that uses what was just learned. Writing every test up front and coding until they pass is the thing to avoid: the design is decided before anything was learned, and the refactoring never happens. If a cycle takes more than a few minutes, the step was too big.

## What this means concretely on this project

TDD is mandatory on the **domain**: everything the site decides, whatever it looks like (ADR 0004).

### Building a piece of domain

1. List the behaviors you expect, in a few words each. The list is a guide, it changes along the way.
2. Pick the simplest one, write its test next to the file (`xxx.test.ts`), see it fail with `pnpm test:watch`
3. Write the least code that makes it pass, even if it looks naive
4. Refactor, code and tests, while everything is green
5. Pick the next behavior. Let the tests push the design: a test that is hard to write says the code is badly cut

### Before a bugfix

1. **Reproduce the bug with a failing test** — this is non-negotiable.
2. Fix the code until the test passes.
3. That test stays in the suite to prevent regression.

Concrete example: PR #14 fixed the breadcrumb falling to 404 on nested routes. The regression test (`it("renders a nested known route with full path check")`) was written **before** the fix and documented the expected behavior.

## What to test (descending priority)

1. **The domain**, in plain TypeScript: which portfolio a visitor gets, when the wheel turns, the content in both languages, what each button does on each screen, which floor comes next.
2. **API routes** (validation, rate-limit, honeypot, error handling): critical product path.
3. **Custom hooks** with side-effects (useIsInView, useIsValidPath): via `@testing-library/react` + `renderHook`.
4. **Critical components** (ContactForm, breadcrumb): user interactions via `@testing-library/user-event`.

## What NOT to test

- 3D scenes, cameras, shaders, animations: checked by eye. If a scene decides something, move the decision to the domain and test it there.
- Whole journeys in a browser: no end-to-end suite on this project.
- Purely presentational components (a `<Divider />` that returns static JSX). One test = zero bugs caught.
- TypeScript types — the compiler does that.
- The internal implementation of a hook — test the contract (input/output), not internal state.

## Mocks — use sparingly

Rule: mock only what is **slow** or **non-deterministic**, never just to "go faster".

- **OK**: mock `Date.now()` via `vi.useFakeTimers()` to test a rate-limit.
- **OK**: mock `fetch` to isolate a component that calls an API.
- **NO**: mock a pure project function just to avoid importing it. Test the real thing.
- **NO**: mock a Zod schema. It is the heart of validation — test the real schema.

## Test structure

```ts
describe("checkRateLimit", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("allows requests under the limit", () => {
    // Arrange
    const check = freshCheck();

    // Act + Assert
    expect(check("ip1", 3, 60_000).ok).toBe(true);
  });
});
```

- `describe` names the unit under test (function, component, hook).
- `it` describes **the expected behavior**, not the implementation. "blocks the request that exceeds the limit" > "returns false when count > limit".
- Arrange / Act / Assert — separate visually.
- One `it` = one behavior. No `it` that tests 5 things.

## Coverage

No rigid numeric target (80%, 100%, etc. = vanity). **Every bug reproduced by a test adds real value.**

Qualitative indicators:
- Every Zod schema has one test per validation rule (min, max, email, honeypot, optional)
- Every API route has tests for: happy path, failed validation, rate-limit, honeypot, missing config
- Every custom hook has a test for its public contract

## Dev workflow

```bash
pnpm test:watch  # dev (Vitest watch mode)
pnpm test        # single run (CI)
```

Never commit if `pnpm test` fails. CI will block it anyway.
