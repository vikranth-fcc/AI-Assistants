# Step 6. Approvals, invoices on hold and activity

**Plan first.** Needs D365: no.

## Prompt

Read `docs/05-security.md` and the first three sections of `docs/06-business-rules.md`.

1. Build the action pattern in `src/domain/actions`. Run `check` before showing the summary and again after confirmation.
2. Add these actions: approve, reject, release invoice, message buyer, mark close task done.
3. Build the purchase order section for all three roles, with both lists, the approval steps and the detail drawer.
4. Build other approvals. Show details and a link to D365.
5. Build invoices on hold for the AP Manager.
6. Build the activity log. Record refused and failed actions too.
7. Add undo for sample data only. Put it behind a sample-mode check, so it cannot appear in live use.
8. Refuse the four blocked actions in `docs/05-security.md` in one central place.

## Done when

- Scenarios T01 to T08, T12 and T15 pass as browser tests
- Unit tests prove that no action runs without a `ConfirmedAction`
- An order that changes between review and confirmation is refused with a clear message
- Double-clicking Confirm runs the action once
