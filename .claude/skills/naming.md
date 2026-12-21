# The art of naming

Reference: *Clean Code* chap. 2 (Uncle Bob), extended with React/TypeScript conventions.

A good name replaces a comment. A bad name lies about intent and makes the code hostile.

## Hard rules (non-negotiable)

### Zero `Helper`, `Utils`, `Manager`, `Data`, `Common`

These words mean nothing. If a module is called `userHelper`, ask yourself **what it actually does** and name it by its intent.

```
NO  src/utils/requests.ts
YES src/lib/siteAnswer.ts  (export answerTo)

NO  dateHelper.ts
YES longDate.ts  (export writeLongDate)

NO  storageManager.ts
YES browserStorage.ts
```

### Functions = verbs

A function *does* something. Its name starts with a verb.

```
YES createVolumeSetting(), writeLongDate(), drawPortfolio(), rememberLocale()
NO  volumeSetting(), longDate(), portfolio(), locale()   (look like data)
```

### Variables and types = nouns

A variable is a *thing*, not an action.

```
YES const portfolio: Portfolio = ...
YES type Period = ...
NO  const drawPortfolio = portfolioNamed(asked)   (variable named like a function)
```

### Booleans = predicates

Prefix with `is`, `has`, `can`, `should`, `will`.

```
YES isRinging, hasExplored, canTurn, isSheetOpen
NO  ringing, explored, turn, sheet
```

## Precision > brevity

A short ambiguous name is worse than a long explicit one.

```
NO  const w = performance.now() / MILLISECONDS     // w = ?
NO  const data = storiesIn(locale)                 // data of what?
YES const waited = performance.now() / MILLISECONDS
YES const stories = storiesIn(locale)
```

Exceptions: classic iterators (`i`, `j`) and trivial lambda parameters (`x => x * 2`).

## No invented abbreviations

```
YES pathname, rememberLocale, createVolumeSetting
NO  pn, remLoc, crtVolSet
```

Standard domain abbreviations are fine: `url`, `api`, `id`, `db`, `env`.

## Don't lie about the type

```
NO  const userList: Set<User>        // lies — it is not a list
YES const users: Set<User>
YES const userList: User[]
```

## Conventions by file type

| Element | Convention | Example |
|---|---|---|
| React component | PascalCase | `GameBoyStage.tsx` |
| Hook | camelCase with `use` | `useObservable.ts` |
| Utility function | camelCase, verb | `createVolumeSetting` |
| Type | PascalCase | `Portfolio`, `Period` |
| Top-level constant | SCREAMING_SNAKE_CASE | `PORTFOLIOS`, `LINE_LENGTH` |
| Feature folder | kebab-case | `door-to-door/` |

## Test file naming

```
YES portfolioChoice.test.ts   (next to the file under test)
YES DoorWords.test.tsx
NO  test-portfolioChoice.ts
NO  DoorWordsSpec.tsx
```

## Exports

**One export per file** when the file represents a primary concept (component, hook, function, major type). Barrel re-exports (`index.ts`) only to group a **public module API**, never to flatten the tree.

## Warning sign: the generic suffix

If you find yourself adding `Type`, `Interface`, `Impl`, `Service`, `Object` to tell two identifiers apart, one of them is poorly named.

```
NO  UserType, UserService, UserImpl
YES User (the type), UserRepository (the domain concept)
```
