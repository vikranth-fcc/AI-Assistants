# Agent backlog

> Status: **Current**, 2026-12-15 (FIN-42 added; HRA-10 to HRA-13 added 2026-12-14). Compiled from the handoff, release notes, and agent documents; **not checked against D365 or the Copilot Studio tenant**. This is the one list of open agent work. The linked documents hold the detail.

**Contents:** [How to use](#how-to-use) · [All agents](#all-agents) · [Finance Agent](#finance-agent) · [HR Agent](#hr-agent) · [Assistant windows](#assistant-windows) · [Closed or out of scope](#closed-or-out-of-scope)

## How to use

- Add one row for each new item, with the next free number in its group. Never reuse a number.
- **Priority** is filled only where the author has set one. A dash means not set.
- **Status:** `Open` (can be worked on), `Testing`, `Waiting` (needs a person, decision, or access), `Not started`, `Parked` (set aside by the author).
- When an item is done, remove its row. Git holds the history.
- **Owner** is who acts next.

## All agents

| ID | Item | Priority | Status | Owner / waiting for | Detail |
|---|---|---|---|---|---|
| GEN-01 | Design agent usage tracking: chat history, credits, refused or failed questions | — | Waiting | Privacy, retention, and access decisions | [Handoff](handoff.md#open-request-agent-usage-tracking) |
| GEN-02 | Set credit limits | — | Waiting | Development head | [Release notes](release-notes.md#open) |
| GEN-03 | Decide request log retention and who reads the log | — | Waiting | Author | [Agent operations](services/agent-operations.md) |
| GEN-04 | Measure the response baseline, apply the shorter-path changes to the instructions, paste, measure again | — | Open | Author | [Measuring a change](services/agent-operations.md#3-measuring-a-change) |
| GEN-05 | Application Insights for end-to-end response times | Low | Parked | Azure subscription | [Agent operations](services/agent-operations.md#2-what-is-tracked) |
| GEN-06 | Confirm one change in the common voice block (reply in the user's language), and that Arabic replies read naturally to a Gulf speaker | — | Waiting | Author, Gulf Arabic speaker | [Common instructions](standards/agent-common-instructions.md) |
| GEN-07 | Finance and security approval before any pilot or higher environment | — | Not started | Finance and security owners | [Testing and release](finance-agent/testing-and-release.md) |

## Finance Agent

| ID | Item | Priority | Status | Owner / waiting for | Detail |
|---|---|---|---|---|---|
| FIN-23 | General ledger: FA-005, 006, 009, 011, 020 deployed to DEV (2026-12-11). Tenant steps done (author). Calls succeeded; figures and the ledger role without Admin not verified. FA-017 is FIN-30; FA-018 is not built beyond named-account voucher lines. Extends FIN-12 and FIN-13 | Top | Testing | Author: test | [Contract](finance-agent/tool-contracts.md#runfinancialquery-general-ledger-datasets) |
| FIN-24 | Rank and filter by amount: top vendor invoices of a period, minimum amount on invoices, payments, and bank transactions (FA-001, 007, 019, 024). FA-024: 500,000 in the company's setup currency, whatever symbol is typed | Top | Testing | Author: test | [Test cases](finance-agent/capabilities.md#6-consultant-test-cases-of-2026-12-10) |
| FIN-25 | Period comparison calculated in D365: vendor payments by month and year, largest increases, customer outstanding increases (FA-002, 012, 013, 014, 022, 023) | Top | Testing | Author: test | [Test cases](finance-agent/capabilities.md#6-consultant-test-cases-of-2026-12-10) |
| FIN-26 | Bank reconciliation ageing (FA-016): age, oldest first, age buckets, and minimum age in days, deployed to DEV 2026-12-11 | Top | Testing | Author: connector, `bank-reports` text, test | [Test cases](finance-agent/capabilities.md#6-consultant-test-cases-of-2026-12-10) |
| FIN-27 | Duplicate invoices: check `Pending` and `Posted`, remove the "not available" conflict in the main text, test with the agent (FA-003) | Top | Testing | Author: test | [Test cases](finance-agent/capabilities.md#6-consultant-test-cases-of-2026-12-10) |
| FIN-28 | Spike and unusual-transaction rules and thresholds, then review flags (FA-001, 004, 007, 008, 013, 018, 021). Part of FIN-14. Limits part answered, see FIN-31 | Top | Waiting | Consultant: date rules (A3) and exceptions (A5), FIN-37 Consultant answered 2026-12-12: journal entries first; limits, baseline, and dates still open ([capabilities](finance-agent/capabilities.md#4-unusual-transaction-patterns-decisions-needed)) | [Decisions](finance-agent/capabilities.md#4-unusual-transaction-patterns-decisions-needed) |
| FIN-29 | Fixed asset acquisitions (FA-010): data part deployed to DEV 2026-12-12 with role `FCC_FinAssetReader`. The deviation check is not built | Top | Open | Author: connector re-import, role assignment, Skill, test; the deviation check waits for FIN-28 rules | [Contract](finance-agent/tool-contracts.md#runfinancialquery-balances-and-fixed-asset-acquisitions) |
| FIN-30 | Petty cash expenses (FA-017): expenses paid from a named account, deployed to DEV 2026-12-11 | Top | Testing | Author: connector, `ledger-reports` text and description, test | [Contract](finance-agent/tool-contracts.md#runfinancialquery-general-ledger-datasets) |
| FIN-01 | Test the report datasets for the 12 tester findings and compare figures with D365 reports | — | Testing | Author with the finance coordinator | [Tester findings](finance-agent/tester-findings.md) |
| FIN-03 | Vendor ledger, settled invoices, sales orders, customer invoice list: run the eight checks (tenant steps done, 2026-12-11) | — | Testing | Author | [Checks](finance-agent/testing-and-release.md#vendor-ledger-and-sales-order-tests-2026-12-09-not-run) |
| FIN-04 | AR collection (step A): paste the dispute and reminder rules and test with the agent | 3 (consultant) | Open | Author | [Step A](finance-agent/priority-agents.md#6-build-step-a-ar-collection-deployed-to-dev-2026-12-02) |
| FIN-05 | AP invoice review (step B, AP-02 and AP-03): assign the role, set up the child agent, run the trial, compare with D365 | 1 (consultant) | Open | Author | [Step B](finance-agent/priority-agents.md#7-build-step-b-ap-invoice-review-deployed-to-dev) |
| FIN-06 | Duplicate rule misses matches when invoice prices include sales tax | 1 (consultant) | Testing | Author: paste the child agent text, compare real invoices | [Step B](finance-agent/priority-agents.md#7-build-step-b-ap-invoice-review-deployed-to-dev) |
| FIN-07 | Payment journal review (step D, PAY-01): confirm defaults D-1 to D-7, set up the child agent, compare a real journal | 1 (consultant) | Open | Author, finance, treasury, security | [Step D](finance-agent/priority-agents.md#9-build-step-d-payment-journal-review-deployed-to-dev) |
| FIN-08 | AP invoice file reading (step C, AP-01) | 1 (consultant) | Parked | Author | [AP-01](finance-agent/priority-agents.md#8-backlog-ap-invoice-file-reading-ap-01) |
| FIN-09 | Bank reconciliation exceptions and match suggestions (step E, BANK-01) | 2 (consultant) | Waiting | Reconciliation feature decision (P-6) | [Decisions](finance-agent/priority-agents.md#5-decisions) |
| FIN-10 | Financial close status: add the action and set up the close child agent | — | Open | Author | [Child agent](finance-agent/instructions.md#2d-financial-close-child-agent-draft-not-tried) |
| FIN-11 | Foundation: reconcile the catalogued query with the three operations; paging, timeout, and failure tests with a second user | — | Open | Signed-in test users | [Step 0](finance-agent/review-feedback.md#step-0-foundation) |
| FIN-12 | Ledger balances and trial balance deployed to DEV 2026-12-12. Open: connector, `ledger-reports` text, test; finance owner confirms E-1 to E-8 (consultant: E-2 to E-6 decided; E-7 and E-8 wait for B3 and B4, FIN-37) | Top | Open | Author: tenant steps; finance owner | [Contract](finance-agent/tool-contracts.md#runfinancialquery-balances-and-fixed-asset-acquisitions) |
| FIN-13 | Variance, trends, KPIs, cash (review step 4) | — | Not started | FIN-12, history, definitions | [Order](finance-agent/review-feedback.md#4-accepted-order-and-progress) |
| FIN-14 | Anomalies, vendor risk, forecasting, scheduled insights (review step 5) | — | Not started | History, thresholds, owners | [Order](finance-agent/review-feedback.md#4-accepted-order-and-progress) |
| FIN-15 | Report files (PDF, XLSX, CSV, DOCX) with the company logo, saved to the user's OneDrive or a SharePoint folder; the AI only triggers it and returns a link (author request 2026-12-14). Parts: FIN-38, FIN-39, FIN-40 | — | Open | Author: destination (OneDrive or SharePoint folder); data protection approval given 2026-12-14 | [File export](finance-agent/instructions.md#file-export-fin-15) |
| FIN-16 | Consultant workbook review: approver, thresholds, success measures, and whether cash application, journals, close, budget, fixed assets, and inventory are built | — | Waiting | Author, consultant | [Author review](finance-agent/consultant-workbook.md#8-author-review) |
| FIN-17 | Name an approver for metric definitions (all are Draft) | — | Waiting | None named (author, 2026-12-01) | [Step 0](finance-agent/review-feedback.md#step-0-foundation) |
| FIN-18 | API path: deploy it, or close the audit and paging gaps in D365 | — | Waiting | Azure subscription decision | [Technical design](technical-design.md#6-api-path-built-not-deployed) |
| FIN-19 | Answer reports with totals and the top 10 by default; no paging to build totals | — | Testing | Author: paste text, publish | [Default answer](finance-agent/instructions.md#default-answer-and-caps-fin-19-fin-22) |
| FIN-20 | Link to existing D365 pages for full detail: open invoice pages deployed to DEV; the mapping for all other datasets is deployed to DEV 2026-12-12 | — | Open | Author: tenant steps; open each link and compare the page | [D365 links](finance-agent/instructions.md#d365-links-for-full-detail-fin-20) |
| FIN-21 | Keep files and report rows away from the model | — | Not started | Link proof in DEV | [Plan](finance-agent/instructions.md#keeping-files-away-from-the-model-fin-21) |
| FIN-22 | Apply the agreed caps: 10 rows, 25 on request, 3 query calls, 5,000 exported rows | — | Testing | Chat caps written; export cap with FIN-15 | [Caps](finance-agent/instructions.md#default-answer-and-caps-fin-19-fin-22) |
| FIN-38 | D365 builds the report file (PDF, XLSX, CSV, DOCX) with the logo from any dataset: `outputFormat` on `runFinancialQuery`. Deployed to DEV 2026-12-14; saved report definitions are FIN-41. Rule (author, 2026-12-14): never a blank or partial file; no file when the result is empty, incomplete, or the build fails, and every column and cell is printed in full | — | Open | Claude: build and deploy the completeness guards; author then re-imports nothing new | [File export](finance-agent/direct-setup.md#13-report-files-fin-38-to-fin-40) |
| FIN-39 | Power Automate flow "Save finance report": calls D365 with the user's own connection, saves the file to the user's OneDrive (default) or a SharePoint folder, returns the link only | — | Open | Flow built as draft 2026-12-14 (steps 4–8); run-only users per user possible. Open: the 4 array filters (vendorAccounts, customerAccounts, bucketDays, mainAccounts) hold the raw queryJson inside a list in the Copilot Studio designer and must be fixed in the Power Automate designer or the flow must refuse them (`FILTER_NOT_SUPPORTED`); flow shows Published in Copilot Studio but Draft in the designer, check. Do not publish before tests. FIN-40: `main.md` now forbids the agent building files itself (it built an Excel without logo on 2026-12-15); author must paste `main.md`, and should check whether the code interpreter is on for the agent | [File export](finance-agent/direct-setup.md#13-report-files-fin-38-to-fin-40) |
| FIN-40 | Agent text `report-files`: ask for the format when it is missing, call the flow once, answer with the link and a one-line summary, never print the rows | — | Open | Author: paste `report-files`, then test | [File export](finance-agent/direct-setup.md#13-report-files-fin-38-to-fin-40) |
| FIN-41 | Promote saved report definitions to reviewed code: export definitions with usage counts; a workflow generates the dataset, tests, and docs and opens a pull request for human review. Needs FIN-38 first | — | Waiting | Author: trigger rule, reviewer, runner (GitHub Actions, Azure DevOps, or manual) | [File export](finance-agent/instructions.md#file-export-fin-15) |
| FIN-42 | Experiment (author 2026-12-15): put the company logo in the agent's knowledge so a file the agent builds can carry it; test whether the agent's code can read the logo. If it works, relax the `main.md` rule against agent-built files | — | Open | Test worked 2026-12-15 (agent built an Excel with the logo from the knowledge file `logo-knowledge-test.xlsx`). Building: skill `built-files` text, `main.md` rule, docs. Then author pastes both texts and tests a real report | [File export](finance-agent/instructions.md#file-export-fin-15) |
| FIN-31 | Unusual transactions without fixed limits (consultant A1, A2a–g, A4): the user gives the amount; with none the agent shows the largest items and calls nothing unusual. Texts `main` and `ledger-reports` changed 2026-12-14. The review list with rule, limit, and baseline is not built for the other skills | — | Testing | Author with the functional consultants: test (tenant steps done 2026-12-14) | [Decisions](finance-agent/capabilities.md#4-unusual-transaction-patterns-decisions-needed) |
| FIN-33 | Ledger expense and voucher datasets include opening, closing, and adjustment entries by default; request field `excludeYearEndEntries` leaves them out; the total carries `IncludesYearEndEntries` (consultant B1). Deployed to DEV 2026-12-14 (194 of 194 X++ tests passed) | — | Testing | Author with the functional consultants: test (tenant steps done 2026-12-14) | [Contract](finance-agent/tool-contracts.md#runfinancialquery-general-ledger-datasets) |
| FIN-34 | Default comparison is the previous period; no budget (consultant B2, E-6). Text `ledger-reports` changed 2026-12-14; the built behavior already matched | — | Testing | Author with the functional consultants: test (tenant steps done 2026-12-14) | [Decisions](finance-agent/capabilities.md#3-general-ledger-expenses-working-defaults) |
| FIN-36 | Collections: mark customers with invoices more than 30 days overdue as a collection risk, sorted by overdue amount and days overdue (consultant C4) | — | Testing | Author with the functional consultants: test (tenant steps done 2026-12-14) | [Step A](finance-agent/priority-agents.md#6-build-step-a-ar-collection-deployed-to-dev-2026-12-02) |
| FIN-37 | Consultant review of the conflict questions A3, A5, B3, B4, C3, C5 (rows 37–56 of the Questions sheet), and D1; apply the answers when they arrive. Not worked until then. Bank-charge identification (C3) stays parked | — | Waiting | Finance consultant (sent 2026-12-14) | [Decisions](finance-agent/capabilities.md#4-unusual-transaction-patterns-decisions-needed) |

## HR Agent

| ID | Item | Priority | Status | Owner / waiting for | Detail |
|---|---|---|---|---|---|
| HRA-01 | Re-import the connector (20 actions), assign the HR manager role, paste instructions, test files | — | Open | Author | [Business answers](hr-agent/overview.md#business-answers-2026-12-09) |
| HRA-02 | Build, deploy, and test the employment verification letter fix; add expected answers and rerun the evaluation | — | Open | Author | [Evaluation](hr-agent/agent-setup.md#evaluation) |
| HRA-03 | Evaluation fails under the HR test account; share the connector with it and retest | — | Open | Author | [Release notes](release-notes.md#open) |
| HRA-04 | Call the operations as a real user and open one file of each format; set up the file download flow | — | Open | HR test user and data | [Verification](hr-agent/overview.md#verification) |
| HRA-05 | HR Assistant in D365: first sign-in and chat, approve colors and role mapping | — | Open | Author | [Overview](hr-agent/overview.md) |
| HRA-06 | Policy answers from D365 | — | Waiting | Where the policies are held | [Business answers](hr-agent/overview.md#business-answers-2026-12-09) |
| HRA-07 | Arabic in PDF files | — | Not started | — | [Business answers](hr-agent/overview.md#business-answers-2026-12-09) |
| HRA-08 | HR manager alert about pending actions | — | Waiting | Which actions | [Business answers](hr-agent/overview.md#business-answers-2026-12-09) |
| HRA-09 | Answer the nine open business questions and decisions HR-01 to HR-10; approve privacy handling | — | Waiting | HR owner | [Open decisions](hr-agent/overview.md#open-decisions) |
| HRA-10 | Attendance, missing punches, unusual patterns, overtime (brief of 2026-12-14, area 4): tables found 2026-12-14 (`JmgTermReg`, `JmgStampJournalTable`, `JmgStampTrans`); DEV has 2017 demo data only; build read-only datasets | — | Open | Claude: build; author: real device feed later | [Brief](hr-agent/coverage.md#brief-of-2026-12-14-five-assistants) |
| HRA-11 | Payroll breakdown by earning and deduction code, month-to-month salary differences, overtime in pay (brief, area 2). Confirmed in `PayrollPayStatementLine` (earning, benefit, tax line types; overtime earning codes exist). Unusual payroll transactions **ignored for now** (author) | — | Open | Claude: build | [Brief](hr-agent/coverage.md#brief-of-2026-12-14-five-assistants) |
| HRA-12 | Leave taken by type (sick leave) and leave trend; next payroll date from the pay calendar (brief, areas 1 and 5) | — | Open | Claude | [Brief](hr-agent/coverage.md#brief-of-2026-12-14-five-assistants) |
| HRA-13 | Recruitment: job publishing is **internal job postings only**; external platforms not yet done. Whether the agent may create the internal posting conflicts with answer 5 | — | Waiting | Author: read-only view of postings, or an exception to answer 5 | [Brief](hr-agent/coverage.md#brief-of-2026-12-14-five-assistants) |

## Assistant windows

| ID | Item | Priority | Status | Owner / waiting for | Detail |
|---|---|---|---|---|---|
| UI-01 | Finance Assistant live tests: second user, no finance access, file download, dictation | — | Open | Author | [Live tests](finance-agent/assistant.md#live-tests-still-to-do) |
| UI-02 | Approve voice dictation (on in DEV since 2026-11-30), the access list, names, and third-party notices | — | Waiting | Security owner | [Assistant](finance-agent/assistant.md) |
| UI-03 | Check window languages in D365 and run the multilingual question set | — | Open | Author | [Handoff](handoff.md#open-work-window-language-and-the-language-switch) |
| UI-04 | Native speaker review of the translations; decide on HR translations | — | Waiting | Native speakers | [Language support](standards/language-support.md) |
| UI-05 | Suggestion buttons for receivables questions | — | Waiting | Which users see them | [Step 1](finance-agent/review-feedback.md#step-1-receivables) |
| UI-06 | Make the assistant control shared before a further assistant is built | — | Not started | — | [Blueprint](standards/agent-blueprint.md) |
| UI-07 | Org catalog submission so other users find the agents in Teams | — | Open | Author | [Handoff](handoff.md#how-to-verify-and-deploy) |
| UI-08 | Hide the assistants when the D365 session times out or D365 is unreachable. Built in the script 2026-12-14 (typing counts as activity); the timeout value is not passed from D365 yet | — | Testing | Author: choose the source of the timeout value (X++ property), then DEV observation with a 5-minute timeout | [Behavior](finance-agent/assistant.md#8-d365-timeout-and-availability) |
| UI-10 | Chat window input: raise the limit from 2,000 to 8,000 characters; when pasted text is longer, tell the user and keep nothing silently cut (author 2026-12-15) | — | Testing | Built 2026-12-15 (script, texts, log field, widget tests). Deployed to DEV 2026-12-15 (202 X++ tests pass). Author: test a long paste and an 8,000-character question with the agent | [Assistant](finance-agent/assistant.md) |
| UI-09 | Verify the Finance Agent in Teams with a second user and upload its icons | — | Open | Author | [Teams](finance-agent/direct-setup.md#10-use-the-agent-in-microsoft-teams) |

## Closed or out of scope

Security findings in earlier model objects are [out of scope](services/security.md#findings-in-earlier-model-objects) (author, 2026-12-01). Do not add them here. The HR Agent stays read-only (HR-11, 2026-12-09).
