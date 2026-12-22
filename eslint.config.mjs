import nextPlugin from '@next/eslint-plugin-next';
import reactPlugin from '@eslint-react/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import js from '@eslint/js';
import eslintComments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import globals from 'globals';
import sonarjs from 'eslint-plugin-sonarjs';

// Clean code rules, ADR 0005. Code written before them is frozen in
// eslint-suppressions.json, so a rule only stops new violations.

const TEST_AND_TOOLING_FILES = ['**/*.test.ts', '**/*.test.tsx', '**/*.config.*', 'vitest.setup.ts'];
// A scene draws, it decides nothing (ADR 0004): positions, angles and colours have no better name than their value.
const SCENE_FILES = ['**/scene/**'];

const PORTFOLIOS = [
  { name: 'gameboy', routes: '(gameboy-3d)' },
  { name: 'door-to-door', routes: '(door-to-door)' },
  { name: 'sneakers', routes: '(sneakers)' },
  { name: 'shift24', routes: '(shift24)' },
];
const IMPORT_LEAVING_THE_FOLDER = {
  regex: '^(\\./)?\\.\\./\\.\\.(/|$)',
  message: 'Import it from @/, so that the boundary between portfolios can be checked.',
};

/** The boundary between portfolios (ADR 0001): the only one these files may import is their own. */
function keepOutOfOtherPortfolios(files, ownPortfolio) {
  const ownFolder = ownPortfolio ? `(?!${ownPortfolio}/)` : '';
  const others = PORTFOLIOS.map(({ name }) => name).filter((name) => name !== ownPortfolio);
  const message = 'No portfolio imports from another. Share it from src/scene, src/content or src/lib (ADR 0001).';
  const patterns = [
    IMPORT_LEAVING_THE_FOLDER,
    { regex: `^@/portfolios/${ownFolder}`, message },
    // One step up is enough to leave a portfolio from its first level, or `src/scene/`.
    { regex: `^(\\./)?\\.\\./(portfolios|${others.join('|')})(/|$)`, message },
  ];
  return { files, rules: { 'no-restricted-imports': ['error', { patterns }] } };
}

// Inline callbacks are left out: a library dictates their signature (`onOpenChange(open: boolean)`).
const NAMED_FUNCTION =
  ':matches(FunctionDeclaration, MethodDefinition > FunctionExpression, Property[method=true] > FunctionExpression, ' +
  'VariableDeclarator > ArrowFunctionExpression, VariableDeclarator > FunctionExpression, PropertyDefinition > ArrowFunctionExpression)';
// Names the code declares; object keys, destructuring and inline callbacks often follow a shape set
// outside the code (`{ data }`, `.then((data) => ...)`).
const CATCH_ALL_NAME = '/^(data|info|manager|helper|util|utils|tmp|temp|obj)$/i';
const DECLARED_NAME =
  ':matches(VariableDeclarator > Identifier.id, FunctionDeclaration > Identifier.id, ClassDeclaration > Identifier.id, ' +
  'PropertyDefinition > Identifier.key, CatchClause > Identifier.param, ImportDefaultSpecifier > Identifier.local)';

const FLAG_ARGUMENT_MESSAGE =
  'Flag argument: the function does two things, split it into two functions with explicit names.';
const CATCH_ALL_NAME_MESSAGE =
  'Catch-all name: name what the value is in this context (data, info, manager, utils... say nothing).';
const MUTATING_SORT_MESSAGE = 'sort() and reverse() mutate the array in place: use toSorted() or toReversed().';

const cleanCodeRules = {
  'max-lines-per-function': ['error', { max: 40, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', 3],
  'max-depth': ['error', 2],
  'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
  'no-nested-ternary': 'error',
  'sonarjs/cognitive-complexity': ['error', 15],

  // `t` is next-intl's own name for the translate function, the others are coordinates.
  'id-length': ['error', { min: 2, exceptions: ['_', 't', 'x', 'y', 'z'], properties: 'never' }],

  '@typescript-eslint/no-magic-numbers': [
    'error',
    {
      ignore: [-1, 0, 1, 100],
      ignoreArrayIndexes: true,
      ignoreDefaultValues: true,
      ignoreClassFieldInitialValues: true,
      ignoreEnums: true,
      ignoreNumericLiteralTypes: true,
      ignoreReadonlyClassProperties: true,
      ignoreTypeIndexes: true,
    },
  ],
  'sonarjs/no-duplicate-string': 'error',
  'sonarjs/no-identical-functions': 'error',

  'sonarjs/no-dead-store': 'error',
  'sonarjs/no-commented-code': 'error',

  'no-param-reassign': ['error', { props: true }],
  'no-new-wrappers': 'error',
  'no-restricted-syntax': [
    'error',
    {
      selector: `${NAMED_FUNCTION} > Identifier.params[typeAnnotation.typeAnnotation.type='TSBooleanKeyword']`,
      message: FLAG_ARGUMENT_MESSAGE,
    },
    {
      selector: `${NAMED_FUNCTION} > AssignmentPattern.params[right.raw=/^(true|false)$/]`,
      message: FLAG_ARGUMENT_MESSAGE,
    },
    {
      selector: `${DECLARED_NAME}[name=${CATCH_ALL_NAME}]`,
      message: CATCH_ALL_NAME_MESSAGE,
    },
    {
      selector: `${NAMED_FUNCTION} > Identifier.params[name=${CATCH_ALL_NAME}]`,
      message: CATCH_ALL_NAME_MESSAGE,
    },
    {
      selector: 'CallExpression[callee.property.name=/^(sort|reverse)$/]',
      message: MUTATING_SORT_MESSAGE,
    },
  ],

  '@eslint-community/eslint-comments/require-description': 'error',
};

const config = [
  {
    ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', '.claude/worktrees/**'],
  },

  // JS recommended
  js.configs.recommended,

  // TypeScript recommended
  ...tseslint.configs.recommended,

  // @eslint-react recommended (replaces eslint-plugin-react; ESLint 10 native)
  reactPlugin.configs['recommended-typescript'],

  // React Hooks recommended (ESLint 10 compatible, flat config)
  reactHooks.configs.flat.recommended,

  // Next.js core-web-vitals as flat config
  {
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },

  // TSX/TS global settings — browser + node globals
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs,cjs}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },

  // Project rules
  {
    rules: {
      // Disallow console.log — only warn/error allowed for server-side logging
      'no-console': ['error', { allow: ['warn', 'error'] }],

      // TypeScript strict rules
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],

      // Correctness
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',

      // Why: @eslint-react introduces stricter rules than the old eslint-plugin-react.
      // These flag legitimate but pre-existing patterns; fixing them is out of scope
      // for a dependency bump. Revisit in a dedicated refactor phase.
      '@eslint-react/no-array-index-key': 'off',
      '@eslint-react/set-state-in-effect': 'off',
    },
  },

  eslintComments.recommended,
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    plugins: { sonarjs },
    rules: cleanCodeRules,
  },
  {
    files: TEST_AND_TOOLING_FILES,
    rules: {
      'max-lines-per-function': 'off',
      'max-lines': 'off',
      '@typescript-eslint/no-magic-numbers': 'off',
      'sonarjs/no-duplicate-string': 'off',
    },
  },
  {
    files: SCENE_FILES,
    rules: { '@typescript-eslint/no-magic-numbers': 'off' },
  },
  keepOutOfOtherPortfolios(['src/scene/**', 'src/wheel/**']),
  ...PORTFOLIOS.map(({ name, routes }) =>
    keepOutOfOtherPortfolios([`src/portfolios/${name}/**`, `src/app/${routes}/**`], name),
  ),

  // Config files use require() for plugin loading — allowed
  {
    files: ['tailwind.config.ts', '*.config.ts', '*.config.js'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
];

export default config;
