# 1. Requirements

## Goal

Give each finance role one screen, shown when they log in to D365, that says what needs attention and lets them act on it safely.

## Users

| Code | Role | Main question |
|---|---|---|
| `fm` | Finance Manager | What must be processed or fixed today? |
| `ap` | Accounts Payable Manager | What can we pay, and what is blocked? |
| `cfo` | CFO | Are we on track, and where is the risk? |

A person with more than one role can switch between their screens. In production, only the roles they hold are shown. The prototype shows all three for demonstration.

Clients are in the GCC. The sample group has four legal entities: Kuwait, Saudi Arabia, UAE and Qatar, reported in KWD.

## Functional requirements

| ID | Requirement | Step |
|---|---|---|
| F01 | Show a different screen for each role | 5 |
| F02 | Filter every screen by legal entity and by November 2026 or year to date | 5 |
| F03 | Open with the most important finding as the headline, written by rules | 5 |
| F04 | Show rich charts with tooltips and a table view | 4, 5 |
| F05 | Show purchase order approvals for all three roles, with approve and reject | 6 |
| F06 | Show other approvals, and open them in D365 | 6 |
| F07 | Show invoices on hold to the AP Manager, with a message to the buyer and release to approval | 6 |
| F08 | Show emails that need action, matched to D365 records | 7 |
| F09 | Prepare an editable reply, let the user review it, then send it | 7 |
| F10 | Offer a linked action for each email, such as recording a promise to pay | 7 |
| F11 | Flag possible fraud and offer no reply | 7 |
| F12 | Keep important reports handy, with pinning | 8 |
| F13 | Let the CFO build a PowerPoint for a chosen audience, with editable charts | 8 |
| F14 | Provide an assistant that reads data and prepares changes for confirmation | 9 |
| F15 | Record every change in an activity log | 6 |
| F16 | Support client, company and default branding | 3 |
| F17 | Let users choose a colour palette, and light, dark or automatic mode | 3 |
| F18 | Send reminders, escalations and scheduled reports automatically | 15 |
| F19 | Support Arabic with a right-to-left layout (optional, not yet approved) | 10 |

## Principles

- **Programming first.** Ordinary code runs figures, alerts, matching, routing, drafts, reports and commands. AI is used only for free text that code cannot handle. See `10-programming-first.md`.
- **The app works without AI.** If AI is unavailable, only free-form questions and rewrites are lost.
- **Launch reports, do not rebuild them.**
- **D365 stays the system of record** for data, workflow and approval limits.

## Non-functional requirements

| Area | Target |
|---|---|
| First useful content | Within 3 seconds on a normal office connection |
| Approvals and emails | Live |
| Trends and KPIs | Scheduled refresh, with the refresh time shown |
| Screen sizes | 360 px wide and up, with no sideways page scroll |
| Accessibility | WCAG 2.2 AA |
| Browsers | Current Edge and Chrome |
| Failure | One failed section shows its own message. The rest of the page still works |

The speed target is a proposal. Agree it with the client.

## Out of scope for version 1

- Releasing payments, changing vendor bank details, posting journals, closing periods
- Reading vendor invoice attachments
- Shared mailboxes
- The Power Apps mobile app
- Other roles, such as Accounts Receivable, Treasury or HR
