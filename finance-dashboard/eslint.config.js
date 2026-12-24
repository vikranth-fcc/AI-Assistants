import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

// Import boundaries (docs/03-architecture.md, docs/10-programming-first.md).
// Each regex matches an import path with an `ai` or `generated` folder in it,
// whether written with the `@/` alias or as a relative path.
const aiImport = {
  regex: '^(@/|(\\.{1,2}/)+)(.*/)?ai(/.*)?$',
  message: 'Only src/features/assistant and src/features/emails may import from src/ai.',
};
const generatedImport = {
  regex: '^(@/|(\\.{1,2}/)+)(.*/)?generated(/.*)?$',
  message: 'Only src/data/live may import from src/generated.',
};
const confirmImport = {
  regex: '^(@/|(\\.{1,2}/)+)(.*/)?confirmation$',
  importNames: ['createConfirmedAction'],
  message: 'Only src/components/ConfirmStep.tsx may create a ConfirmedAction (CLAUDE.md rule 1).',
};
const restrictImports = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

export default tseslint.config(
  {
    ignores: [
      'dist',
      'coverage',
      'playwright-report',
      'test-results',
      'src/generated',
      'prototype',
    ],
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.strictTypeChecked],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  {
    files: ['eslint.config.js'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  // Default for all app code: neither src/ai nor src/generated, and no creating confirmed actions.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: restrictImports(aiImport, generatedImport, confirmImport),
  },
  // The two features allowed to use AI, and the AI module itself.
  {
    files: [
      'src/features/assistant/**/*.{ts,tsx}',
      'src/features/emails/**/*.{ts,tsx}',
      'src/ai/**/*.{ts,tsx}',
    ],
    rules: restrictImports(generatedImport, confirmImport),
  },
  // The only place allowed to use generated Power Apps code.
  {
    files: ['src/data/live/**/*.{ts,tsx}'],
    rules: restrictImports(aiImport, confirmImport),
  },
  // The only place allowed to create a ConfirmedAction, and the tests of the action pattern.
  {
    files: [
      'src/components/ConfirmStep.tsx',
      'src/domain/actions/confirmation.test.ts',
      'src/domain/actions/actions.test.ts',
      'src/domain/actions/emailActions.test.ts',
      'src/domain/actions/assistantActions.test.ts',
    ],
    rules: restrictImports(aiImport, generatedImport),
  },
  prettier,
);
