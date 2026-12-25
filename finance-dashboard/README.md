# Finance role dashboard for Dynamics 365 F&O

A dashboard that opens inside Dynamics 365 Finance & Operations (D365) and shows each finance role its own approvals, emails, figures, reports and assistant. Version 1 covers three roles: Finance Manager, Accounts Payable (AP) Manager and CFO.

This folder is a handover package. It holds the specification, the approved prototype and the prompts to build the real app with Claude Code.

## What is here

| Path | Purpose |
|---|---|
| `CLAUDE.md` | Rules Claude Code reads at the start of every session |
| `docs/01-requirements.md` | Scope and requirements |
| `docs/02-screens-and-kpis.md` | Each screen, chart and calculation |
| `docs/03-architecture.md` | Technical design and folder structure |
| `docs/04-data-and-integration.md` | Data needed, Dataverse tables, D365 and Outlook access |
| `docs/05-security.md` | Access, blocked actions and audit |
| `docs/06-business-rules.md` | Purchase orders, invoices, emails, assistant, presentations |
| `docs/07-design-system.md` | Colours, branding, motion, accessibility |
| `docs/08-test-plan.md` | Expected figures and test cases |
| `docs/09-open-decisions.md` | Decisions and technical risks still open |
| `docs/10-programming-first.md` | What runs on code, and the three places AI is allowed |
| `prompts/` | Build prompts, one file per step |
| `prototype/index.html` | The approved prototype, with sample data. Needs internet access for its charts and PowerPoint export. Free-form AI is not available when it is opened as a file |
| `diagrams/` | Architecture and security diagrams |

## Main rule

The app runs on ordinary programming. AI is **off by default** and allowed in only three places, all of them free text that code cannot handle. Everything still works without it. See `docs/10-programming-first.md`.

## Before you start

**On your computer**

- Node.js (LTS version) and Git
- Claude Code and an account that can use it
- A code editor, such as VS Code, to review changes

**From step 12 onwards**

- A Power Platform **development** environment with code apps enabled and Dataverse
- A D365 F&O **sandbox** linked to that environment. Never use production
- A Power Apps Premium licence for each test user
- A Power Platform admin and a D365 developer who can help

Steps 1 to 11 need no D365 or Power Platform access. They use sample data only.

## Run, test and build the app

You need Node.js (LTS version). The browser tests also need Google Chrome. Run these in the `finance-dashboard` folder:

| Command | What it does |
|---|---|
| `npm ci` | Installs the packages. Do this first |
| `npm run dev` | Starts the app at http://localhost:5173 with sample data |
| `npm run lint` | Checks the code rules, including who may import `src/ai` |
| `npm run typecheck` | Checks the types |
| `npm test` | Runs the unit tests |
| `npm run test:e2e` | Runs the browser tests. It starts the app if it is not running |
| `npm run build` | Builds the app into `dist` |
| `npx vite preview` | Shows the built app |

Add `#role=fm`, `#role=ap` or `#role=cfo` to the address to open a role's screen. Changes made in the app are to sample data only, and are lost when the page is refreshed.

## Install Claude Code and start

Windows PowerShell:

```powershell
irm https://claude.ai/install.ps1 | iex
```

macOS or Linux:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Open a new terminal, then:

```bash
cd finance-dashboard
git init
git add .
git commit -m "Specification and prototype"
claude
```

Sign in when asked.

## How to work through the prompts

1. Open the prompt file for the step, starting with `prompts/01-project-setup.md`.
2. In Claude Code, type: `Read prompts/01-project-setup.md and carry it out.`
3. For steps marked **Plan first**, press `Shift+Tab` until plan mode is on. Review the plan before you approve it.
4. Check the result against the "Done when" list in the prompt. Run the app and look at it.
5. Ask Claude Code to commit the step.
6. Type `/clear` before the next step, so each one starts fresh.

Do the steps in order. Do not start a step while tests from the previous one fail.

| Step | Prompt | Needs D365 |
|---|---|---|
| 1 | Project setup | No |
| 2 | Sample data and calculations | No |
| 3 | Theme, branding and layout | No |
| 4 | Charts | No |
| 5 | Three role screens | No |
| 6 | Purchase order and other approvals | No |
| 7 | Emails and drafts | No |
| 8 | Reports and PowerPoint | No |
| 9 | Assistant | No |
| 10 | Arabic and right-to-left (optional) | No |
| 11 | Quality review | No |
| 12 | Technical proof in D365 | **Yes** |
| 13 | Live data | **Yes** |
| 14 | Live approvals and Outlook | **Yes** |
| 15 | Automation | **Yes** |
| 16 | Security review and release | **Yes** |

Step 12 tests the biggest technical risks. If D365 access is available early, run it straight after step 1, because its result can change the design.

## Safety

- Never paste passwords, client secrets, tokens or real customer data into a prompt or a file.
- Never connect Claude Code to a production environment.
- Read every command that changes a Power Platform or D365 environment before you approve it.
- Keep the permission mode on one that asks before acting for steps 12 to 16.
