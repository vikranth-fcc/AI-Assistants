# 9. Open decisions and risks

## Decisions

Claude Code must use the default and say so until a decision is recorded here.

| # | Decision | Owner | Default for now | Decision made |
|---|---|---|---|---|
| D1 | Real purchase order path and limits, by legal entity | Client finance | AP, FM, then CFO from KWD 50,000 | |
| D2 | May the AP Manager approve both orders and invoices? | Client audit | Yes, in the sample only | |
| D3 | Should an over-budget order be blocked or only warned? | Client finance | Warn | |
| D4 | Is the list of blocked actions right? | Client finance and audit | Keep all four blocked | |
| D5 | Is Fabric or Synapse Link available? | Client IT | Assume Fabric | |
| D6 | Personal mailboxes only, or shared ones too? | Client finance | Personal only | |
| D7 | Is Arabic needed in version 1? | Client | Build ready for it, English first | Yes (2026-12-24). A native speaker must review the translation |
| D8 | Real client and company logos and colours | Client, Wrexim | Placeholders | |
| D9 | Client PowerPoint template | Client | Own simple layout | |
| D10 | Where AI runs, and may it process emails and finance data? | Client IT security | AI off in live use until agreed | |
| D11 | How long to keep the activity log, and who reads it? | Client audit | Keep everything | |
| D12 | Consolidated CFO figures: which currency and rates? | Client finance | KWD, already converted | |
| D13 | Which custom reports do users ask for most? | Client finance | List in `02-screens-and-kpis.md` | |
| D14 | Real covenant definitions, limits and certificate dates, and where debt data is held | Client finance | The sample covenants in `02-screens-and-kpis.md` | |

## Technical risks to prove in step 12

| # | Risk | If it fails |
|---|---|---|
| R1 | The app does not load or sign in inside the D365 iframe | Open it as a full page from a D365 tile |
| R2 | The page cannot be the first one after login | A D365 developer adds an extension, or users set it as their start page |
| R3 | Purchase order work items cannot be completed through `WorkflowWorkItems` | Extend the action manager class or add an X++ service |
| R4 | A code app cannot call the Copilot Studio agent as the user | Use a Power Automate flow, or leave free-form AI out |
| R5 | Needed data has no standard entity | Add a custom entity, or drop the item |
| R6 | Licence cost is too high | Reconsider the hosting before step 13 |
