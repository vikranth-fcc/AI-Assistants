# HR Agent: requirement coverage

> Status: **Self-assessment**, 2026-12-01 (areas 15 and 25 updated 2026-12-09; five-assistant brief scored 2026-12-14, updated 2026-12-15), against [requirements.md](requirements.md). Source compiles; **nothing is deployed, and no HR test has run**.

## How to read

| State | Meaning |
|---|---|
| **Built** | Every point has D365 source, or is fully a matter of agent wording that is written |
| **Rules** | Delivered mainly as agent instructions: the model is told to do it; D365 cannot enforce it |
| **Partial** | Some points are built; the gaps are named |

No area is complete in the sense of working for users: that needs deployment, a connector, and an agent.

## Summary

| State | Areas |
|---|---|
| Built | 12 |
| Rules | 7 |
| Partial | 21 |
| Nothing at all | 0 |
| **Total** | **40** |

## Areas

| # | Area | State | Delivered | Missing or limited |
|---|---|---|---|---|
| 1 | Role (audiences and integrations) | Partial | D365 HR data; role per audience | Dataverse, Outlook, Teams actions, learning, payroll and benefit providers, Power BI, reporting services not integrated; no learning-team role |
| 2 | Core principles | Rules | In instructions; access, privacy, and no-change limits enforced in D365 | Policy compliance depends on a policy source |
| 3 | User role detection | Built | `getMyRoles`; per-company role check on every call | Administrator is the D365 system administrator |
| 4 | Request execution framework | Partial | Steps in instructions; authorization and logging in D365 | "Execute approved action" records a request only |
| 5 | Intent categories | Partial | [Intent map](playbooks.md#intent-map) covers every intent | Several intents end in a request, not a transaction |
| 6 | Employee self-service | Partial | Leave balance, pay statements, benefits, personal data, training, certificates, employment letter draft; requests for leave, cancellation, updates, reimbursement | Leave is not created or cancelled in D365; payslip document not downloaded; policy validation absent; reimbursement status is the request status, not payment |
| 7 | Manager assistant | Partial | Team leave, approval queue (HR Agent requests), headcount via org chart, goals, skills, certificates, training, review packet, hiring request | Standard D365 workflow approvals not shown; no performance scores; no team succession view |
| 8 | Talent management | Partial | Goals, performance journal (own), skills, certificates, training, position history; [talent format](playbooks.md#response-formats) | No competency ratings or feedback trends; HR cannot read others' performance journals; mobility only as transfers |
| 9 | Learning and development | Partial | Own and team training, required flag, course catalogue, job preferred skills and certificates against own, skill gaps; priority order in instructions | No computed recommendations, mentorship, or career-goal source |
| 10 | Recruitment assistant | Partial | Requisitions, pipeline, candidate qualifications without protected data or scoring, offer draft, interview request | No matching score, interview calendar or Outlook scheduling, offer tracking beyond application status |
| 11 | HR business partner mode | Partial | [Format](playbooks.md#response-formats); movement, transfers, succession coverage, skills, requisitions | No attrition **risk** prediction or organization health index |
| 12 | Workforce analytics | Partial | Headcount, attrition, hiring trend, transfers, diversity, span of control, cost, skill gap | No composite effectiveness measure; cost is pay-rate totals, not annualized; history trends only for movement |
| 13 | CHRO advisory | Rules | Format; executive briefing PDF with facts | Executive role sees aggregates only, so succession and skill-gap sections need the HR role |
| 14 | Policy engine | Rules | Answer format and exact fallback; clarification request | **No policy library connected** |
| 15 | Employee relations | Partial | Escalation rules; the agent points to the HR Manager and records nothing (2026-12-09); restricted request queue stays in the X++ service | Nobody is notified automatically (see area 30) |
| 16 | Compliance engine | Partial | Risk level on sensitive requests; escalation rules; approval by another person | No automated risk evaluation or workflow engine |
| 17 | Data privacy | Built | Role-based datasets, masking, withheld small groups, excluded fields, every call logged; review findings fixed | Untested, including D365 row-level security; differencing over time possible |
| 18 | Reporting engine | Partial | Excel, PDF, CSV, HTML, interactive table in chat | **Power BI links not built**; turning returned file content into a chat download needs a Copilot Studio flow |
| 19 | Report generation process | Built | Dataset, permission, retrieval, file, log, summary in one operation | Accuracy validation is stated basis and completeness only |
| 20 | Excel rules | Built | Summary with KPIs, Details, Charts, Metadata; filter, sorting, data bars, chart, pivot, totals | Datasets without numbers have no chart; the pivot repeats chart totals |
| 21 | PDF rules | Partial | Title, summary, KPIs, risks, trends, chart, tables, recommendations, date, source | Plain layout; recommendations are general; Arabic and mixed lines are drawn as images (deployed to DEV 2026-12-15): correct letter shapes and direction, but the text cannot be selected or searched; Arabic table cells are not drawn in the PDF tables yet (the PDF has table text lines only) |
| 22 | CSV rules | Built | Raw rows, UTF-8, no formatting or hidden fields, only authorized columns, formula-safe | |
| 23 | Report interpretation | Partial | Files carry insights, rule-based risks and trends, confidence | Trends only for workforce movement and payroll; recommendations in files are general |
| 24 | Document generation | Partial | Employment verification, offer draft, manager review, performance and training summaries, promotion packet, executive briefing; workforce reports | No policy summary documents (no source); drafts only |
| 25 | Natural language report builder | Rules | Intent map, 69 datasets, filters, dates, formats | Limited to catalogued datasets; no free-form columns |
| 26 | Quick actions | Built | [Suggested prompts](playbooks.md#quick-actions); HR Assistant buttons by role | Not deployed; role mapping needs review |
| 27 | Prompt templates | Built | All ten [mapped](playbooks.md#prompt-templates) | |
| 28 | Confidence framework | Built | D365 returns level and reason for datasets; agent rules | HIGH needs approved definitions |
| 29 | Audit trail | Partial | User, roles, time, operation and dataset, company, outcome, rows; failures logged; request decisions with approver | Dataset reads record no risk level; profile reads do not record whose profile |
| 30 | Escalation criteria | Partial | Criteria and output; restricted request queue | **No notification** to the owner; no named owners |
| 31 | Continuous improvement | Rules | Usage and request-trend datasets; [review table](playbooks.md#continuous-improvement) | No automatic periodic recommendations; question text only in Copilot Studio |
| 32 | Success metrics | Rules | [Measures](playbooks.md#success-measures) | No targets or measurement |
| 33 | Master data areas (16) | Built | All 16 readable for the person's own record, including emergency contacts and payroll tax codes (bank masked) | HR access to others covers fewer areas, by design |
| 34 | Master view | Partial | Employee profile, search, organization tree and chart, employment and position history, transfers, own compensation history | No compensation history of another person |
| 35 | Master maintenance | Partial | Update requests for any area, with identity, permission, number screening, log | **No update is executed**; no field-level rules |
| 36 | Search | Built | Location, title or position, department, hire dates, certificate, reports (org chart), open positions | Searching a manager by name needs their personnel number first |
| 37 | Master reports | Partial | Master, gender and age demographics, contacts, skills, tenure, location, department, organization tree, transfers in Excel, PDF, CSV | Certification report limited to expiry in a date range; transfers cover at most a year per report |
| 38 | Profile insights | Built | `EMPLOYEE_PROFILE` for HR readers and own-data datasets cover every listed item | |
| 39 | Organization structure | Partial | Organization tree, chart to three levels, team, coverage risk | No drawn chart; **no successor candidates** (no succession table found) |
| 40 | Master analytics | Rules | Department, location, tenure, skills, certifications | Requirement text is cut off; remainder unknown |

## Brief of 2026-12-14: five assistants

A shorter brief (HR, Payroll, Recruitment, Attendance and Time Entry, HR Analytics; 25 points) is scored against the build. Source for this check: the datasets in [tool-contracts.md](tool-contracts.md#datasets) and the X++ catalogue; nothing was run. **Author review:** approve the scoring and the order below.

| State | Points | Meaning |
|---|---|---|
| Covered (read-only, in D365 data) | 5 | Works once deployed and tried |
| Partial | 8 | Some of the point is built |
| Missing | 12 | Nothing in source |

### 1. HR Assistant

| Point | State | Basis |
|---|---|---|
| Annual leave balance | Covered | `getMyLeaveBalances`; tried in preview 2026-12-08 |
| Sick leave taken | Deployed to DEV (2026-12-15) | `MY_LEAVE_TAKEN`: approved or completed leave by month and type |
| Salary structure | Partial | `MY_COMPENSATION`; pay components per pay statement in `MY_PAYSTATEMENTS` |
| Next payroll date | Deployed to DEV (2026-12-15) | `MY_PAY_CALENDAR`: next three pay periods and default payment dates of your pay cycle |

### 2. Payroll Assistant

| Point | State | Basis |
|---|---|---|
| Monthly payroll summary | Covered | `PAYROLL_SUMMARY` and `generateHrReport` (small groups withheld) |
| Salary calculation differences | Deployed to DEV (2026-12-15) | `PAYROLL_BREAKDOWN`: change from the previous month per code, for one employee or all |
| Overtime and deductions | Deployed to DEV (2026-12-15) | `PAYROLL_BREAKDOWN`: overtime earning codes, employee deductions (benefit, tax), employer lines; not deployed. Overtime **hours worked** come from attendance (HRA-10) |
| Unusual payroll transactions | Ignored (author, 2026-12-14) | No rule; the breakdown shows the change per code and judges nothing |
| Employee-wise payroll reports | Covered | `EMPLOYEE_PAYSTATEMENTS` for HR manager and payroll |

### 3. Recruitment Assistant

| Point | State | Basis |
|---|---|---|
| Publish jobs on platforms | Partial | Internal postings only (author, 2026-12-15): `JOB_POSTINGS` reads where each recruitment project is advertised, the period, and the ad text; the agent creates no posting (read only, decided); outside job boards are not built |
| Read and analyse CVs | Missing | No document reading; only `CANDIDATE_SKILLS` from recruitment data |
| Extract candidate information | Partial | Qualifications from D365 recruitment records, not from CV files |
| Match skills to job descriptions | Built, deployed to DEV (2026-12-16) | `CANDIDATE_JOB_MATCH` lists each applicant's matched and missing preferred skills and certificates for the project's job, with a count; no match score or ranking (by design). Skills in CV files come with flow 6 ([HRA-18](../backlog.md#hr-agent)) |
| Interview scheduling and communication | Missing | Offer draft only; no Outlook or calendar |

### 4. Attendance and Time Entry

| Point | State | Basis |
|---|---|---|
| Biometric attendance | Deployed to DEV (2026-12-15) | `ATTENDANCE_DAILY`, `MY_ATTENDANCE` over D365 clock-in and clock-out registrations. **No device feed**: biometric devices must write into D365; DEV has 2017 demo data |
| Missing punches | Deployed to DEV (2026-12-15) | Flags missing clock-out, missing clock-in, uneven punches (`ATTENDANCE_EXCEPTIONS`) |
| Unusual attendance patterns | Partial | Fixed flags only (over 12 hours, clock-out not after clock-in); no shift or schedule comparison, no late-arrival rule |
| Overtime | Deployed to DEV (2026-12-15) | `ATTENDANCE_OVERTIME`, overtime column of the daily list; from calculated journals only (none in DEV) |
| Supervisor approval summaries | Deployed to DEV (2026-12-15) | `TEAM_ATTENDANCE` (direct reports: punches, overtime, whether approved); approval itself stays in D365 |

### 5. HR Analytics

| Point | State | Basis |
|---|---|---|
| Employee turnover | Covered | `WORKFORCE_MOVEMENT`, `EXITS`, `NEW_HIRES` |
| Department-wise manpower | Covered | `HEADCOUNT_BY_DEPARTMENT`, `HEADCOUNT_BY_LOCATION` |
| Salary cost analysis | Partial | `COMPENSATION_SUMMARY`, `PAYROLL_SUMMARY`; pay-rate totals, not annualized |
| Leave trends | Deployed to DEV (2026-12-15) | `LEAVE_TAKEN` by month and leave type, with a chart series |
| Workforce planning and forecasting | Built, deployed to DEV (2026-12-15) | `WORKFORCE_FORECAST`: six-month straight-line headcount projection with low and high cases from 12 months of hires and exits; plus `OPEN_POSITIONS`, `SUCCESSION_RISK`. A trend illustration only: no seasonality, budget, or planned hires |

### Author answers and findings, 2026-12-14

| Question | Answer | Finding (DEV database read, nothing changed) |
|---|---|---|
| Where do time data live? | Find by reverse engineering | Standard D365 time and attendance (`Jmg` tables): `JmgTermReg` (terminal registrations, `REGDATETIME`, `REGTYPE`, `WORKER`), `JmgStampJournalTable` and `JmgStampTrans` (daily journals and lines), `JmgProfileCalendar` (time profiles). DEV holds only Contoso demo data: 74 registrations for 8 workers (Jan to Feb 2017), 150 journals (2014 to May 2017), 0 stamp lines, 0 profile calendars. **No biometric device source is known**; a device would have to write into `JmgTermReg` |
| Do pay statement lines carry earning and deduction codes? | Yes | Confirmed: `PayrollPayStatementLine` is one table with three line types: earning (2,864 lines, `EARNINGCODE`, quantity, rate), benefit (14,063, `BENEFIT`), and tax (18,158, `TAXCODE`). 56 earning codes in DEV, including `Overtime`, `Overtime 1.0x`, `1.5x`, `2.0x`. Lines dated 2015-12-28 to 2016-12-31. Deductions are the benefit and tax lines |
| Unusual payroll transactions | Ignore for now | Not built; no rule |
| Job boards, writing | Internal job posting only; external not yet done | Whether the agent may create the internal posting is open (backlog HRA-13) |
| Next payroll date | (not asked) | `PayrollPayPeriod` holds period start, end, `DEFAULTPAYMENTDATE` per pay cycle (6 cycles); a next-pay-date dataset is possible |

### What closes these gaps

| Gap | State |
|---|---|
| Payroll by earning (incl. overtime), benefit and tax; month-to-month difference per employee | Source found; build as read-only datasets for HR manager and payroll ([backlog HRA-11](../backlog.md#hr-agent)) |
| Next payroll date | Source found (`PayrollPayPeriod`); build ([HRA-12](../backlog.md#hr-agent)) |
| Leave taken by type, leave trend | Source is the leave transactions already read for balances; build ([HRA-12](../backlog.md#hr-agent)) |
| Attendance, missing punches, patterns, overtime hours | Standard tables found, **DEV data is 2017 demo data only**; datasets can be built and tested against it, but real value needs the device feed ([HRA-10](../backlog.md#hr-agent)) |
| Unusual payroll transactions | Ignored by the author for now |
| Publish jobs, read CVs, schedule interviews | Internal postings are read only (author, 2026-12-15: `JOB_POSTINGS`, deployed to DEV). CV reading and Outlook scheduling need systems not yet named, and the agent writes nothing. External job boards are not built |
| Forecasting | Trend method chosen by Claude (straight line from hires and exits); **Author review:** confirm it, or name a planning source |

Suggested order, all read-only (leave, pay calendar, payroll, and attendance are deployed to DEV; the connector is not re-imported): leave taken and trend, next payroll date, payroll breakdown and comparison, then attendance.

## What closes the gaps

| Gap | Needs |
|---|---|
| Real transactions (leave, personal data, approvals through D365 workflow) | Your approval of each write design; HR owner for rules |
| Payroll provider, benefits provider, learning, Outlook, Power BI | Which systems, access, and licences |
| Policy engine and policy documents | The approved policies and a SharePoint library |
| Escalation notification | Named owners and a channel (Power Automate flow) |
| File download in chat | Copilot Studio flow in your tenant |
| HR Assistant colors and assistant deployment | Approval of colors; resource files, application registration, and settings |
| Competency ratings, feedback, succession plans, career goals | No D365 tables found; name the system that holds them |
| HIGH confidence, success targets | Approved definitions and targets |
