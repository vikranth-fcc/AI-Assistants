# Review, step 11

Date: 2026-12-24. Reviewed at commit `bda0bf4`, on sample data, with AI off. The serious findings and M1 were then fixed, with approval, on the same day.

**Result:** every automated test passes. **No serious finding is open:** S1 to S4 are fixed. No code exists for the four blocked actions.

## Findings, most serious first

"Serious" means it weakens a control, or fails WCAG 2.2 level A or AA, which `01-requirements.md` asks for.

### Serious (all fixed)

| ID | Finding | Evidence at the review | Fix |
|---|---|---|---|
| S1 | **A change was not checked against the roles and legal entities the user holds.** The screens offer only held roles, so a user could not reach this. | With a user who holds only `ap` for Kuwait, `evaluateAction('approve', 'cfo', …)` allowed PO-7748 and PO-7736 (Qatar). | `registry.ts` refuses a role the user does not hold. A record in an entity the user cannot see is treated as if it does not exist. D365 must still enforce access in live use. |
| S2 | **The assistant button covered the control that has keyboard focus** (WCAG 2.4.11, AA). While fixing it, the sticky header was found to do the same when moving backwards. | All 5 points tested on the control were covered for "Pin Customer statement" (360 px) and "Show table" (768 px). | The page keeps space for both when it scrolls to a control (`app.css`). Tested forwards and backwards at 360, 600, 768 and 1280 px. |
| S3 | **Keyboard focus was lost after an approval** (WCAG 2.4.3, A). | After approving PO-7759 as AP, focus went to the page body or to "Appearance". | When the control that opened the drawer is gone, focus goes to the heading of its section (`Drawer.tsx`). |
| S4 | **Spoken names did not contain the visible text** (WCAG 2.5.3, A). | "Mark done" was named "Mark Consolidation as done". A pinned report's button shows "Pinned" but was named "Pin Vendor ageing". | Names now start with the visible text, such as "Mark done: Consolidation", in English and Arabic. A new scan does not report them. |

**Check in step 13:** S3 looks for the opening control when the drawer closes. If live data is slow and the list changes after that, focus can still be lost.

### Medium

| ID | Finding | Evidence | Proposal |
|---|---|---|---|
| M1 | **Fixed.** Any role could mark a close task as done through the assistant. | `closeTasks.ts` had no role check. | Decided on 2026-12-24: Finance Manager only. Added to `06-business-rules.md`. |
| M5 | Any role can change the sample high-value limit through the assistant. | `limit.ts` has no role check. It refuses on live data. | No change needed: the docs call it a prototype feature. |
| M2 | Data does not refresh every 5 minutes while the page is visible, as `04-data-and-integration.md` asks. It loads on open and after each change. | No timer in `src`. | Add in step 13. It has no effect on sample data. |
| M3 | `npm audit` reports 2 high entries for one problem: `image-size`, used by `pptxgenjs` 4.0.1. | The browser build of `pptxgenjs` switches `image-size` off, and it is not in our built file. The app is not exposed. | Do not run `npm audit fix --force`: it installs an older version. Check again before release. |
| M4 | The assistant rules in `src/domain` import from `screens`, `features` or `app`. The domain should not depend on screens. | `aiAnswer.ts`, `answers.ts`, `views.ts`. Also `src/data/sample/settings.ts`. | Move the shared pure functions into `src/domain`. |

### Low

| ID | Finding |
|---|---|
| L1 | 24 exported values and 11 exported types are not imported by another file. No unused files or packages were found. |
| L2 | Repeated code is 0.19%: a 34-line block in the AP and CFO screens, and an 11-line block in two charts. |
| L3 | Two panels add up amounts themselves with the tested `sum` function (`PurchaseOrderPanel.tsx`, `HeldInvoicesPanel.tsx`). No other business calculation was found in components, apart from comparisons with targets. |
| L4 | Largest code files: `slides.ts` (549 lines), `Assistant.tsx` (403), `answers.ts` (392), `changes.ts` (379), `DeckBuilder.tsx` (374). |
| L5 | An open drawer adds a second page banner for screen readers, and the filter bar is outside any landmark. These are best practice, not WCAG failures. |
| L6 | In Arabic, some key figures wrap onto two lines, and record numbers can break at the hyphen at 360 px. |

## 1. Requirements

| ID | State | Note |
|---|---|---|
| F01–F05, F07 | Done | On sample data |
| F06 Other approvals | Partly | Shown, but "Open in D365" explains the link until step 14 |
| F08–F11 Emails | Done | On sample data. Nothing is really sent until step 14 |
| F12 Reports and pinning | Partly | Pins are kept on the device until step 13. Links come in step 14 |
| F13 PowerPoint | Done | The Arabic file has not been opened in real PowerPoint |
| F14 Assistant | Done | Rules only. AI is off |
| F15 Activity log | Partly | Kept in memory until step 13 |
| F16 Branding | Partly | All three brands work. Real colours (D8) and brands by legal entity are missing |
| F17 Palettes and modes | Done | |
| F18 Reminders and schedules | Missing | Planned for step 15 |
| F19 Arabic | Done | A native speaker must still review it: see `arabic-review.md` |

| Other target | State |
|---|---|
| First content within 3 seconds | Met on sample data, see part 6 |
| Live approvals and emails, scheduled KPIs | Missing until steps 13 and 14. See M2 |
| 360 px and up, no sideways scroll | Met |
| WCAG 2.2 AA | No known failure after the fixes. A screen reader test is still needed |
| Current Edge and Chrome | Met |
| One failed section leaves the rest working | Met |

Open decisions D1–D6 and D8–D13 still use the defaults in `09-open-decisions.md`.

## 2. Test plan

| Check | Result |
|---|---|
| Lint, typecheck, build, formatting | Pass |
| Unit tests | 1,525 of 1,525, after the fixes |
| Browser tests | 116 of 116 in Chrome, after the fixes. In Edge, 101 of 101 before the fixes, and the layout, action and presentation tests again after them |
| Expected figures, T01–T16, A01–A07 | Pass. Each case number is in a test name |
| Widths 360, 768, 1280, 1920 | Pass |
| Each data source failing on its own | Pass: 28 sources on 3 screens. The four the page needs to start (user, entities, settings, data status) show one clear message. Purchase order details and the activity log load only when opened, so they were checked by reading the code |
| Empty lists | Pass, in the existing tests |
| Reduced motion, reduced transparency | Pass |
| Screen reader | **Not done.** A person must test with one |
| Live tests | Not in this step |

## 3. Rules in CLAUDE.md

| Rule | Result | Evidence |
|---|---|---|
| 1. Propose, show, confirm, check, write, log | Kept | `ConfirmStep.tsx` alone can create a confirmed action (lint rule). Each runs once |
| 2. Only `src/domain/actions` changes data | Kept | The sample service writes only what `runOnSample` returns, or restores with undo |
| 3. Four blocked actions | Kept | `blocked.ts` refuses them. No action of that kind is registered |
| 4. Outside text is data, never HTML | Kept | No `innerHTML` or similar in `src`. Tests A04 and A05 |
| 5. Programming first | Kept | `aiEnabled` is false. Only the assistant and emails import `src/ai`. Test A06 |
| 6. Signed-in user's identity | Nothing to check yet | No live connection exists |
| 7. Hiding is not security | Kept | The app now also checks the role and entity (S1). D365 must enforce access in live use |
| 8. No secrets or real data | Kept | Search found none. Every address uses `.example` |

Conventions: no hex colours outside `src/theme`, no left or right CSS, and a unit test for every file in `src/domain/calc`.

## 4. Code

See M4 and L1–L4.

## 5. Accessibility

- **Automated (axe-core):** 76 scans of the screens, drawers, chat and presentation builder, in light, dark, English and Arabic, with every palette and brand. The WCAG result was S4, now fixed. One other report, hidden elements that take focus, comes from Fluent's own focus guards and is not a fault.
- **Contrast:** 72 more scans with solid backgrounds found no failure. The tool could not judge some text inside charts.
- **Keyboard:** every control on the three screens can be reached and has visible focus styling. An order can be approved without a mouse. The problems were S2 and S3, now fixed.

## 6. Size and speed

The first screen downloads 488 KB, including charts and fonts. The PowerPoint code (125 KB compressed) loads only when it is needed.

| Connection | First content | Heading | First chart |
|---|---|---|---|
| 10 Mbps, 40 ms | 0.4 s | 0.5 s | 1.1 s |
| 10 Mbps, 40 ms, processor 4 times slower | 0.8 s | 1.3 s | 2.9 s |
| 1.6 Mbps, 150 ms, processor 4 times slower | 2.1 s | 2.5 s | 5.0 s |

Middle value of 5 runs of the production build on this computer. The slower screen of `fm` and `cfo` is shown; the last row is `fm` only, because the test ran out of time. **Live data will add time,** so measure again in step 13.

## 7. Packages

See M3. `vite` has a small update (8.4.6).
