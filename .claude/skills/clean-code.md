# Clean Code — project standards

References: Uncle Bob (Clean Code), Kent Beck (Simple Design), Robert C. Martin (SOLID), Eric Evans (DDD).

## SRP — Single Responsibility Principle

A module, component, or function = **one reason to change**.

Warning signs:
- A function or a component over 40 lines, a file over 300 (ESLint stops both)
- A file importing from 5 different domains
- "And" in the description: "this component draws the menu **and** follows the keyboard **and** decides which floor comes next"

Fix: split into several units. Each unit has a name that describes its single responsibility.

## Law of Demeter

Only talk to your direct neighbours. An object should not know the internals of another.

```ts
// NO — deep chain
user.profile.address.city.toUpperCase()

// YES — encapsulation
user.getCityUppercase()
```

Warning signs: `a.b.c.d`, deep destructuring in props, nested ternaries on `pathname.startsWith().includes()`.

## Simple Design (Kent Beck, in order)

1. **Passes the tests**
2. **Reveals intent** (naming)
3. **Zero duplication** (DRY, applied with judgment)
4. **Minimal** — nothing extra

If a rule is violated, walk back up the list to find where to fix it.

## No Primitive Obsession

A domain concept is not a raw `string`. Build a dedicated type.

```ts
// NO
function sharedUrl(portfolio: string, locale: string): string

// YES
type Portfolio = (typeof PORTFOLIOS)[number];
function sharedUrl(portfolio: Portfolio, locale: Locale): string
```

On this project: `Portfolio`, `Locale`, `ProjectId`, `Floor`, etc. are already typed. Never regress to `any` or raw `string`.

## Zero duplication

Three similar occurrences = extract. **Not before two, not after four.** Kent Beck's rule.

Be careful: apparent duplication is not always real duplication. Two identical Tailwind class strings today that represent two different concepts — don't extract.

## Comments = deodorant

A comment usually signals a naming or structural problem, not a best practice.

**Banned:**
- Comments that paraphrase the code (`// increment i`)
- Comments describing the call site (`// used by DoorToDoorStage`)
- Comments that belong in the PR description (`// fixes bug from ticket #123`)
- Multi-line JSDoc docstrings on trivial functions

**Allowed (rare):**
- `// Why: <non-obvious reason>` on a business invariant, required hack, external constraint
- `// TODO(YYYY-MM-DD): <action>` with a date and specific action

## No dead code

- Unused functions → remove
- Commented-out variables → remove
- Unused imports → remove (ESLint should catch these)
- Debug `console.log` → remove before commit
- Words in `messages/` or in the copy of a portfolio that nothing shows any more → remove

## No `any`, no `as`, no `@ts-ignore`

Strict TypeScript is there to be used. If you are tempted to reach for any of the three:

1. First try to improve the upstream typing
2. If an external API forces a cast, use `as` with a `// Why: <externally mistyped API>` comment
3. Never `any`. Use `unknown` if truly unknown, then narrow it, as `portfolioNamed` does with the name in a cookie or a link.

## Errors

- No silent `try/catch` swallowing. When a refusal is expected, say why it changes nothing: see `src/lib/browserStorage.ts`
- What comes from outside (a cookie, a link, the storage) can be wrong → do what the site does without it
- A scene that cannot be drawn → the visitor gets the text version, never an empty page

## Quick review — pre-PR checklist

- [ ] No `any` introduced
- [ ] No comment that paraphrases the code
- [ ] Nothing added to `eslint-suppressions.json`
- [ ] No hard-coded string that should live in `src/content/facts.ts`, in `messages/`, in the words of a portfolio or in a type
- [ ] No obvious duplication (same Tailwind classes, same logic)
- [ ] Domain code built with TDD (see `tdd.md`), and no decision left inside a component or a scene
- [ ] Every check listed in `CLAUDE.md` green locally
