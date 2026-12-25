# Step 14. Live approvals, Outlook and reports

**Plan first. Use a mode that asks before acting.** Needs D365: yes, development and sandbox only.

## Prompt

Read `docs/05-security.md`, `docs/06-business-rules.md` and `docs/proof-results.md`.

1. Connect approve and reject to the D365 workflow, as the signed-in user. Read the item again just before completing it.
2. Show D365's own message when it refuses. Never work around a refusal.
3. Connect invoice release and buyer messages only if step 12 confirmed a supported way. If not, link to D365.
4. Connect Outlook with the user's own mailbox. Load only matching messages. Reply in the same conversation.
5. Write every action to the activity log, including refusals and failures. If the log cannot be written, do not run the action.
6. If D365 succeeds but the final log entry fails, tell the user and record it for retry. Do not repeat the approval.
7. Link reports to their D365 menu items. Pass filters only where the report accepts them.
8. Remove undo for live actions.
9. Leave `aiEnabled` off. Connect the real AI service only if decision D10 is recorded as approved.

Use test records and test mailboxes only.

## Done when

- All live tests in `docs/08-test-plan.md` pass
- T01 to T06 pass with real sandbox orders
- No code path exists for the four blocked actions
