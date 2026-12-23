# Step 1. Project setup

**Plan first.** Needs D365: no.

## Prompt

Read `CLAUDE.md`, `docs/03-architecture.md` and `docs/10-programming-first.md`.

Set up the project in this folder. Keep the existing files.

1. Create a React and TypeScript app with Vite. Turn on strict mode.
2. Add Fluent UI React v9, ECharts, PptxGenJS, Vitest, React Testing Library, Playwright, ESLint and Prettier. Use current stable versions that work together.
3. Create the folders in `docs/03-architecture.md`, plus `src/ai`.
4. Add these scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`.
5. Add an import rule: only `src/features/assistant` and `src/features/emails` may import from `src/ai`. Only `src/data/live` may import from `src/generated`.
6. Add a settings module with `aiEnabled`, off by default.
7. Show a simple page with the text "Finance dashboard" from the English translation file.
8. Add a `.gitignore` that excludes environment files and secrets.

Do not build any screens yet.

## Done when

- All scripts pass
- A test import that breaks each rule makes lint fail. Remove the test import afterwards
- The page opens with `npm run dev`
