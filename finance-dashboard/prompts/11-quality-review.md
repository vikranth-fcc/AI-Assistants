# Step 11. Quality review

Needs D365: no.

## Prompt

Review the whole app against `docs/`. Do not add features.

1. Compare each requirement in `docs/01-requirements.md` with the code. List what is done, partly done and missing.
2. Run all of `docs/08-test-plan.md` except the live tests.
3. Check the rules in `CLAUDE.md`, one by one, and show the evidence.
4. Look for calculations inside components, repeated code, unused code and large files.
5. Check accessibility with an automated tool, then by keyboard.
6. Check the size of the build and the time to first content.
7. Check packages for known security problems.

Write the results in `docs/review-step-11.md`, most serious first. Fix the serious ones after I approve the list.

## Done when

- All tests pass with AI off
- The review file has no open serious findings
- `README.md` explains how to run, test and build the app
