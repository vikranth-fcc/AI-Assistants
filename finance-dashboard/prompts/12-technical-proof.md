# Step 12. Technical proof in D365

**Plan first. Use a mode that asks before acting.** Needs D365: yes, development and sandbox only.

## Before you start

Have these ready. Do not put secrets in files or prompts.

- Development environment ID
- D365 sandbox address
- Two test users with different roles
- A test purchase order waiting for approval
- The Power Platform admin and the D365 developer

## Prompt

Read `docs/03-architecture.md`, `docs/04-data-and-integration.md` and the risks in `docs/09-open-decisions.md`.

Prove or disprove risks R1 to R5 with the smallest possible test for each. Do this on a separate branch. Do not connect the main app yet.

First, open the current code apps quickstart and command reference on Microsoft Learn. The command line has changed several times, so use what those pages and `--help` show today. Tell me which tool and version you will use.

1. **R1:** Publish a very small code app that shows the signed-in user's name. Give the admin exact steps to allow the D365 address in the content security settings. Give the D365 developer exact steps to show the app with a `WebsiteHostControl`.
2. **R2:** Write the options for making it the first page after login, with the effort for each.
3. **R3:** Read the test user's items from `WorkflowWorkItems`. Then, **after I say yes**, validate and complete one test purchase order as that user. Check the workflow history shows the user's own name.
4. **R4:** Call the Copilot Studio agent as the signed-in user. If that is not supported, test a flow.
5. **R5:** Read the entity metadata. Fill in the "Confirmed entity" column in `docs/04-data-and-integration.md`. Mark anything missing. Do not guess names.

Before each command that changes an environment, tell me the environment and what it changes, and wait.

## Done when

- `docs/proof-results.md` shows the result, evidence and next step for each risk
- Each failed test has a recommended fallback
- I have decided how to continue
